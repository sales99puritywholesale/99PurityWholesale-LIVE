-- Staff can record a payment that arrived without the customer reporting it. It is saved as already confirmed, marked entered_by_staff,
-- and is as final as any other confirmed payment (the guard on public.payments forbids edits and deletes).

alter table public.payments add column entered_by_staff boolean not null default false;

create function public.rpc_admin_payment_record(p_invoice_id uuid, p_amount_cents bigint, p_method text, p_received_on date, p_note text,
                                                p_idempotency_key uuid, p_bank_reference text default null) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_note  text := nullif(btrim(p_note), '');
  v_bank  text := nullif(btrim(p_bank_reference), '');
  v_pay   uuid;
  v_paid  bigint;
  v_new   text;
  i       record;
begin
  v_gate := private.staff_gate('payments.confirm', 'staff.payment.record', true, 'invoice', p_invoice_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_amount_cents is null or p_amount_cents < 1 or p_amount_cents > 1000000000000
     or p_method is null or p_method not in ('wire', 'zelle', 'ach', 'check', 'other')
     or p_received_on is null or p_received_on < date '2020-01-01' or p_received_on > (now() at time zone 'utc')::date + 1
     or v_note is null or length(v_note) > 300 or length(coalesce(v_bank, '')) > 120 or p_idempotency_key is null then
    raise exception 'invalid payment' using errcode = '22023';
  end if;
  -- the invoice lock serializes this with confirmations and with a double submit of the same form
  select x.id, x.organization_id, x.status, x.total_cents, x.paid_cents into i from public.invoices x where x.id = p_invoice_id for update;
  if not found then return jsonb_build_object('ok', false, 'code', 'invoice_not_found'); end if;
  select p.id into v_pay from public.payments p where p.organization_id = i.organization_id and p.reported_by = v_actor and p.idempotency_key = p_idempotency_key;
  if found then return jsonb_build_object('ok', true, 'code', 'recorded', 'payment_id', v_pay, 'replay', true); end if;
  if i.status not in ('open', 'partially_paid') then return jsonb_build_object('ok', false, 'code', 'invoice_not_payable'); end if;
  if p_amount_cents > i.total_cents - i.paid_cents then return jsonb_build_object('ok', false, 'code', 'exceeds_balance'); end if;

  insert into public.payments (organization_id, invoice_id, method, claimed_cents, status, reported_by, idempotency_key,
                               confirmed_cents, received_on, bank_reference, reviewed_by, reviewed_at, review_note, entered_by_staff)
  values (i.organization_id, i.id, p_method, p_amount_cents, 'confirmed', v_actor, p_idempotency_key,
          p_amount_cents, p_received_on, v_bank, v_actor, now(), v_note, true)
  returning id into v_pay;
  select coalesce(sum(p.confirmed_cents), 0) into v_paid from public.payments p where p.invoice_id = i.id and p.status = 'confirmed';
  v_new := case when v_paid >= i.total_cents then 'paid' else 'partially_paid' end;
  update public.invoices set paid_cents = v_paid, status = v_new where id = i.id;
  insert into public.payment_events (payment_id, from_status, to_status, amount_cents, actor_user_id, actor_kind, note)
  values (v_pay, null, 'confirmed', p_amount_cents, v_actor, 'staff', v_note);
  perform private.write_audit(v_actor, 'staff', 'staff.payment.record', 'success', i.organization_id, 'payment', v_pay::text,
                              jsonb_build_object('invoice_id', i.id, 'method', p_method, 'amount_cents', p_amount_cents, 'invoice_status', v_new));
  return jsonb_build_object('ok', true, 'code', 'recorded', 'payment_id', v_pay, 'invoice_status', v_new, 'paid_cents', v_paid, 'replay', false);
end;
$$;

revoke all on function public.rpc_admin_payment_record(uuid, bigint, text, date, text, uuid, text) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_payment_record(uuid, bigint, text, date, text, uuid, text) to authenticated;

-- The staff invoice view now says which payments staff entered.
create or replace function public.rpc_admin_invoice_get(p_invoice_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
  i      record;
begin
  v_gate := private.staff_gate('org.billing.read', 'staff.invoice.get', false, 'invoice', p_invoice_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  select x.id, x.invoice_number, x.order_id, x.kind, x.organization_id, x.status, x.total_cents, x.paid_cents, x.currency, x.terms, x.issued_at, x.due_at, x.voided_at, x.void_reason,
         o.order_number, g.name as org_name, g.code as org_code into i
    from public.invoices x left join public.orders o on o.id = x.order_id join public.organizations g on g.id = x.organization_id where x.id = p_invoice_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'invoice_not_found'); end if;
  return jsonb_build_object('ok', true,
    'invoice', jsonb_build_object('invoice_id', i.id, 'invoice_number', i.invoice_number, 'order_id', i.order_id, 'kind', i.kind, 'order_number', i.order_number, 'status', i.status,
                                  'total_cents', i.total_cents, 'paid_cents', i.paid_cents, 'currency', i.currency, 'terms', i.terms, 'issued_at', i.issued_at,
                                  'due_at', i.due_at, 'voided_at', i.voided_at, 'void_reason', i.void_reason,
                                  'organization_id', i.organization_id, 'organization_name', i.org_name, 'organization_code', i.org_code),
    'lines', (select coalesce(jsonb_agg(jsonb_build_object('line_type', l.line_type, 'description', l.description, 'quantity', l.quantity,
                       'unit_price_cents', l.unit_price_cents, 'line_total_cents', l.line_total_cents) order by l.description), '[]'::jsonb)
                from public.invoice_lines l where l.invoice_id = i.id),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('payment_id', p.id, 'method', p.method, 'status', p.status, 'claimed_cents', p.claimed_cents,
                       'confirmed_cents', p.confirmed_cents, 'reference', p.reference, 'sent_on', p.sent_on, 'received_on', p.received_on,
                       'bank_reference', p.bank_reference, 'review_note', p.review_note, 'reviewed_at', p.reviewed_at, 'created_at', p.created_at, 'entered_by_staff', p.entered_by_staff)
                       order by p.created_at), '[]'::jsonb)
                from public.payments p where p.invoice_id = i.id));
end;
$$;
