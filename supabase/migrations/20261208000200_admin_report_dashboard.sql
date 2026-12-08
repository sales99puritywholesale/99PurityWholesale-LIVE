-- The reports screen: period totals (with the period before for comparison), daily sales, sales by category and product, the orders and payouts of the period. Read only.
-- Cancelled orders are counted separately and left out of every money figure, as in rpc_admin_report('sales').

create function public.rpc_admin_report_dashboard(p_from date, p_to date) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
  v_prev_from date;
  v_prev_to date;
begin
  if p_from is null or p_to is null or p_from > p_to or p_to - p_from > 366 or p_from < date '2020-01-01' or p_to > current_date + 1 then raise exception 'invalid arguments' using errcode = '22023'; end if;
  v_gate := private.staff_gate('org.billing.read', 'staff.report.dashboard', false, 'report', 'dashboard');
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  v_prev_to := p_from - 1;
  v_prev_from := v_prev_to - (p_to - p_from);
  return jsonb_build_object('ok', true,
    'current', (select jsonb_build_object(
        'sales_cents', coalesce(sum(o.total_cents) filter (where o.status <> 'cancelled'), 0), 'orders', count(*) filter (where o.status <> 'cancelled'), 'cancelled', count(*) filter (where o.status = 'cancelled'),
        'accrued_cents', (select coalesce(sum(e.amount_cents), 0) from public.commission_entries e where e.entry_type = 'accrual' and (e.created_at at time zone 'utc')::date between p_from and p_to))
      from public.orders o where (o.created_at at time zone 'utc')::date between p_from and p_to),
    'previous', (select jsonb_build_object(
        'sales_cents', coalesce(sum(o.total_cents) filter (where o.status <> 'cancelled'), 0), 'orders', count(*) filter (where o.status <> 'cancelled'), 'cancelled', count(*) filter (where o.status = 'cancelled'),
        'accrued_cents', (select coalesce(sum(e.amount_cents), 0) from public.commission_entries e where e.entry_type = 'accrual' and (e.created_at at time zone 'utc')::date between v_prev_from and v_prev_to))
      from public.orders o where (o.created_at at time zone 'utc')::date between v_prev_from and v_prev_to),
    'daily', (select jsonb_agg(jsonb_build_object('day', d.day, 'sales_cents', coalesce((select sum(o.total_cents) from public.orders o where o.status <> 'cancelled' and (o.created_at at time zone 'utc')::date = d.day), 0)) order by d.day)
                from (select (p_from + n) as day from generate_series(0, p_to - p_from) n) d),
    'categories', (select coalesce(jsonb_agg(jsonb_build_object('category', t.category, 'total_cents', t.total_cents) order by t.total_cents desc, t.category), '[]'::jsonb)
                     from (select p.category, sum(i.line_total_cents)::bigint as total_cents
                             from public.order_items i join public.orders o on o.id = i.order_id join public.product_variants v on v.id = i.variant_id join public.products p on p.id = v.product_id
                            where o.status <> 'cancelled' and (o.created_at at time zone 'utc')::date between p_from and p_to group by p.category) t),
    'products', (select coalesce(jsonb_agg(jsonb_build_object('product_name', t.product_name, 'spec', t.spec, 'sku', t.sku, 'quantity', t.quantity, 'total_cents', t.total_cents) order by t.total_cents desc, t.sku), '[]'::jsonb)
                   from (select max(i.product_name) as product_name, max(i.spec) as spec, i.sku, sum(i.quantity)::int as quantity, sum(i.line_total_cents)::bigint as total_cents
                           from public.order_items i join public.orders o on o.id = i.order_id
                          where o.status <> 'cancelled' and (o.created_at at time zone 'utc')::date between p_from and p_to group by i.sku order by 5 desc, i.sku limit 2000) t),
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('order_number', t.order_number, 'organization_name', t.name, 'placed_on', t.placed_on, 'status', t.status, 'total_cents', t.total_cents) order by t.created_at desc), '[]'::jsonb)
                 from (select o.order_number, g.name, (o.created_at at time zone 'utc')::date as placed_on, o.status, o.total_cents, o.created_at
                         from public.orders o join public.organizations g on g.id = o.organization_id
                        where (o.created_at at time zone 'utc')::date between p_from and p_to order by o.created_at desc limit 2000) t),
    'payouts', (select coalesce(jsonb_agg(jsonb_build_object('paid_on', t.paid_on, 'organization_name', t.name, 'method', t.method, 'reference', t.reference, 'amount_cents', t.amount_cents) order by t.paid_on desc, t.name), '[]'::jsonb)
                  from (select y.paid_on, g.name, y.method, y.reference, y.amount_cents
                          from public.commission_payouts y join public.organizations g on g.id = y.referrer_org_id
                         where y.paid_on between p_from and p_to order by y.paid_on desc limit 2000) t));
end;
$$;

revoke all on function public.rpc_admin_report_dashboard(date, date) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_report_dashboard(date, date) to authenticated;
