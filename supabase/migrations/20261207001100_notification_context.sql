-- Who to e-mail about an event, with the few facts the message needs. The web server sends the mail.
-- Exactly one selector. A member of the organization may read it (their own action triggers the mail); anyone else needs staff access.

create function public.rpc_notify_context(p_organization_id uuid default null, p_order_id uuid default null, p_invoice_id uuid default null,
                                          p_payment_id uuid default null, p_fo_id uuid default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_org     uuid := p_organization_id;
  v_order   uuid := p_order_id;
  v_invoice uuid := p_invoice_id;
  v_amount  bigint;
  v_number  text;
  v_sandbox boolean := false;
  v_gate    text;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if num_nonnulls(p_organization_id, p_order_id, p_invoice_id, p_payment_id, p_fo_id) <> 1 then raise exception 'invalid arguments' using errcode = '22023'; end if;
  if p_payment_id is not null then
    select p.invoice_id, coalesce(p.confirmed_cents, p.claimed_cents) into v_invoice, v_amount from public.payments p where p.id = p_payment_id;
  end if;
  if v_invoice is not null then select i.organization_id, i.order_id into v_org, v_order from public.invoices i where i.id = v_invoice; end if;
  if p_order_id is not null then
    select o.organization_id into v_org from public.orders o where o.id = p_order_id;
    select i.id into v_invoice from public.invoices i where i.order_id = p_order_id;
  end if;
  if p_fo_id is not null then
    select f.organization_id, f.order_number, f.is_sandbox into v_org, v_number, v_sandbox from public.fulfillment_orders f where f.id = p_fo_id;
  end if;
  if v_org is null or not (v_org in (select private.my_org_ids())) then
    v_gate := private.staff_gate('org.read', 'staff.notify.context', false, 'organization', v_org::text);
    if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  end if;
  if v_org is null then return jsonb_build_object('ok', false, 'code', 'not_found'); end if;
  return jsonb_build_object('ok', true,
    'organization_id', v_org,
    'organization_name', (select g.name from public.organizations g where g.id = v_org),
    'recipients', (select coalesce(jsonb_agg(distinct u.email), '[]'::jsonb) from auth.users u
                    where u.email is not null and (
                      u.id in (select m.user_id from public.organization_members m where m.organization_id = v_org and m.role = 'owner' and m.status = 'active')
                      or u.id in (select o.placed_by from public.orders o where o.id = v_order))),
    'order_id', v_order,
    'order_number', coalesce(v_number, (select o.order_number from public.orders o where o.id = v_order)),
    'order_total_cents', (select o.total_cents from public.orders o where o.id = v_order),
    'sandbox', v_sandbox,
    'invoice_id', v_invoice,
    'invoice_number', (select i.invoice_number from public.invoices i where i.id = v_invoice),
    'balance_cents', (select i.total_cents - i.paid_cents from public.invoices i where i.id = v_invoice),
    'void_reason', (select i.void_reason from public.invoices i where i.id = v_invoice),
    'payment_cents', v_amount);
end;
$$;

revoke all on function public.rpc_notify_context(uuid, uuid, uuid, uuid, uuid) from public, anon, authenticated, service_role;
grant execute on function public.rpc_notify_context(uuid, uuid, uuid, uuid, uuid) to authenticated;
