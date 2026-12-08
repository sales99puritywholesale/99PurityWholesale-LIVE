-- The reconciliation list also returns who entered each payment (customer or staff) and the date the money arrived. Needs 20261207000900.

create or replace function public.rpc_admin_payments_list(p_status text default 'reported', p_limit integer default 100) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
  v_rows jsonb;
begin
  v_gate := private.staff_gate('payments.reconcile', 'staff.payment.list', false, 'payment', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_status is not null and p_status not in ('reported', 'confirmed', 'rejected', 'duplicate') then raise exception 'invalid arguments' using errcode = '22023'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('payment_id', p.id, 'invoice_id', i.id, 'invoice_number', i.invoice_number, 'invoice_status', i.status,
                                               'invoice_total_cents', i.total_cents, 'invoice_paid_cents', i.paid_cents, 'organization_name', g.name,
                                               'organization_code', g.code, 'method', p.method, 'status', p.status, 'claimed_cents', p.claimed_cents,
                                               'confirmed_cents', p.confirmed_cents, 'reference', p.reference, 'sent_on', p.sent_on, 'note', p.note,
                                               'created_at', p.created_at, 'received_on', p.received_on, 'entered_by_staff', p.entered_by_staff) order by p.created_at), '[]'::jsonb)
    into v_rows
    from (select x.id, x.invoice_id, x.organization_id, x.method, x.status, x.claimed_cents, x.confirmed_cents, x.reference, x.sent_on, x.note, x.created_at, x.received_on, x.entered_by_staff from public.payments x
           where p_status is null or x.status = p_status order by x.created_at limit least(greatest(coalesce(p_limit, 100), 1), 500)) p
    join public.invoices i on i.id = p.invoice_id
    join public.organizations g on g.id = p.organization_id;
  return jsonb_build_object('ok', true, 'payments', v_rows);
end;
$$;
