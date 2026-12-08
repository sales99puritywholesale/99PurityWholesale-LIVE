-- The commissions screen: the ledger (for the activity list and export) and when each plan was created. Read only.

create function public.rpc_admin_commission_ledger() returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
begin
  v_gate := private.staff_gate('org.billing.read', 'staff.commissions.ledger', false, 'commission', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  return jsonb_build_object('ok', true,
    'plans', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'created_at', p.created_at)), '[]'::jsonb) from public.commission_plans p),
    'entries', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'created_at', t.created_at, 'organization_name', t.org_name, 'referred_name', t.referred_name, 'entry_type', t.entry_type,
                                                             'amount_cents', t.amount_cents, 'base_cents', t.base_cents, 'rate_bps', t.rate_bps, 'available_at', t.available_at,
                                                             'invoice_number', t.invoice_number, 'reason', t.reason) order by t.created_at desc, t.id), '[]'::jsonb)
                  from (select e.id, e.created_at, g.name as org_name, g2.name as referred_name, e.entry_type, e.amount_cents, e.base_cents, e.rate_bps, e.available_at, i.invoice_number, e.reason
                          from public.commission_entries e
                          join public.organizations g on g.id = e.referrer_org_id
                          left join public.organizations g2 on g2.id = e.referred_org_id
                          left join public.invoices i on i.id = e.invoice_id
                         order by e.created_at desc, e.id limit 2000) t));
end;
$$;

revoke all on function public.rpc_admin_commission_ledger() from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_commission_ledger() to authenticated;
