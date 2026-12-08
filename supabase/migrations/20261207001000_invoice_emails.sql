-- Invoice e-mails: who to write to, and a log of what was sent. The mail itself is sent by the web server.

create table public.invoice_emails (
  id         uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete restrict,
  kind       text not null check (kind in ('issued', 'reminder')),
  recipients integer not null check (recipients between 1 and 20),
  sent_by    uuid not null,
  created_at timestamptz not null default now()
);
create index invoice_emails_invoice_idx on public.invoice_emails (invoice_id, created_at desc);
alter table public.invoice_emails enable row level security;
revoke all on table public.invoice_emails from public, anon, authenticated, service_role;

-- Exactly one selector: an invoice, an order, or an organization (its setup and funding invoices).
-- A member of the invoice's organization may read this (checkout sends the mail in the buyer's session); anyone else needs staff billing access.
create function public.rpc_invoice_email_targets(p_invoice_id uuid default null, p_order_id uuid default null, p_organization_id uuid default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_org  uuid;
  v_gate text;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if num_nonnulls(p_invoice_id, p_order_id, p_organization_id) <> 1 then raise exception 'invalid arguments' using errcode = '22023'; end if;
  if p_organization_id is not null then v_org := p_organization_id;
  else select i.organization_id into v_org from public.invoices i where i.id = p_invoice_id or i.order_id = p_order_id limit 1;
  end if;
  if v_org is null or not (v_org in (select private.my_org_ids())) then
    v_gate := private.staff_gate('org.billing.read', 'staff.invoice.email', false, 'organization', v_org::text);
    if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  end if;
  return jsonb_build_object('ok', true, 'invoices', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'invoice_id', i.id, 'invoice_number', i.invoice_number, 'organization_id', i.organization_id, 'organization_name', g.name,
      'status', i.status, 'total_cents', i.total_cents, 'paid_cents', i.paid_cents, 'due_at', i.due_at,
      'recipients', (select coalesce(jsonb_agg(distinct u.email), '[]'::jsonb) from auth.users u
                      where u.email is not null and (
                        u.id in (select m.user_id from public.organization_members m where m.organization_id = i.organization_id and m.role = 'owner' and m.status = 'active')
                        or u.id in (select o.placed_by from public.orders o where o.id = i.order_id))),
      'issued_sent_at', (select max(e.created_at) from public.invoice_emails e where e.invoice_id = i.id and e.kind = 'issued'),
      'reminder_sent_at', (select max(e.created_at) from public.invoice_emails e where e.invoice_id = i.id and e.kind = 'reminder')
    ) order by i.invoice_number), '[]'::jsonb)
    from public.invoices i join public.organizations g on g.id = i.organization_id
    where i.organization_id = v_org
      and (i.id = p_invoice_id or i.order_id = p_order_id or (p_organization_id is not null and i.kind in ('setup', 'funding')))));
end;
$$;

create function public.rpc_invoice_email_log(p_invoice_id uuid, p_kind text, p_recipients integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_org   uuid;
  v_gate  text;
begin
  if v_actor is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if p_kind is null or p_kind not in ('issued', 'reminder') or p_recipients is null or p_recipients not between 1 and 20 then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  select i.organization_id into v_org from public.invoices i where i.id = p_invoice_id;
  if v_org is null then return jsonb_build_object('ok', false, 'code', 'invoice_not_found'); end if;
  if p_kind = 'reminder' or not (v_org in (select private.my_org_ids())) then
    v_gate := private.staff_gate('org.billing.read', 'staff.invoice.email', false, 'invoice', p_invoice_id::text);
    if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  end if;
  insert into public.invoice_emails (invoice_id, kind, recipients, sent_by) values (p_invoice_id, p_kind, p_recipients, v_actor);
  return jsonb_build_object('ok', true, 'code', 'logged');
end;
$$;

revoke all on function public.rpc_invoice_email_targets(uuid, uuid, uuid), public.rpc_invoice_email_log(uuid, text, integer) from public, anon, authenticated, service_role;
grant execute on function public.rpc_invoice_email_targets(uuid, uuid, uuid), public.rpc_invoice_email_log(uuid, text, integer) to authenticated;
