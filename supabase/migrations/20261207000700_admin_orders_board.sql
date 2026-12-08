-- 20261207000700_admin_orders_board.sql
-- Read-only function behind the Orders screen: one call returns everything for a date range (orders, daily activity, counts per status and the
-- comparison with the period just before), so the figures are exact however many orders exist. Same gate as the existing order list (org.read).
-- Money and counts only; nothing is written. The list itself is capped at 500 rows (newest first) and says when it was cut.

create function public.rpc_admin_orders_board(p_from date, p_to date) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
  v_days integer;
  v_pf   date;
  v_pt   date;
  v_cnt  integer;
  v_val  bigint;
  v_pcnt integer;
  v_pval bigint;
begin
  v_gate := private.staff_gate('org.read', 'staff.orders.board', false, 'orders', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_from is null or p_to is null or p_from > p_to or p_to - p_from > 365 then
    return jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;
  v_days := (p_to - p_from) + 1;
  v_pt := p_from - 1;
  v_pf := p_from - v_days;

  select count(*)::int, coalesce(sum(o.total_cents), 0)::bigint into v_cnt, v_val
    from public.orders o where (o.created_at at time zone 'utc')::date between p_from and p_to;
  select count(*)::int, coalesce(sum(o.total_cents), 0)::bigint into v_pcnt, v_pval
    from public.orders o where (o.created_at at time zone 'utc')::date between v_pf and v_pt;

  return jsonb_build_object('ok', true,
    'total', v_cnt, 'value_cents', v_val, 'prev_total', v_pcnt, 'prev_value_cents', v_pval, 'truncated', v_cnt > 500,
    'by_status', (select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb)
                    from (select o.status, count(*)::int as n from public.orders o where (o.created_at at time zone 'utc')::date between p_from and p_to group by o.status) s),
    'series', (select coalesce(jsonb_agg(jsonb_build_object('day', g.d, 'orders', coalesce(x.n, 0), 'value_cents', coalesce(x.v, 0)) order by g.d), '[]'::jsonb)
                 from (select gs::date as d from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') as gs) g
                 left join (select (o.created_at at time zone 'utc')::date as d, count(*)::int as n, sum(o.total_cents)::bigint as v
                              from public.orders o where (o.created_at at time zone 'utc')::date between p_from and p_to group by 1) x on x.d = g.d),
    'orders', (select coalesce(jsonb_agg(jsonb_build_object(
                  'order_id', o.id, 'order_number', o.order_number, 'status', o.status, 'total_cents', o.total_cents, 'created_at', o.created_at,
                  'organization_id', o.organization_id, 'organization_name', g.name, 'organization_code', g.code,
                  'items', (select count(*)::int from public.order_items i where i.order_id = o.id),
                  'fulfillment', (select b.status from public.onboarding_instances b where b.organization_id = o.organization_id)) order by o.created_at desc), '[]'::jsonb)
                 from (select * from public.orders x where (x.created_at at time zone 'utc')::date between p_from and p_to order by x.created_at desc limit 500) o
                 join public.organizations g on g.id = o.organization_id));
end;
$$;

revoke all on function public.rpc_admin_orders_board(date, date) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_orders_board(date, date) to authenticated;
