-- The customer dashboard: this month's purchases (with the same days of last month), the chosen period by day (with the period before), top products and recent orders.
-- Read only, members of the organization only (same gate as rpc_orders_list). Cancelled orders are left out of every figure; days are UTC.

create function public.rpc_customer_dashboard(p_organization_id uuid, p_days integer default 30) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_from date;
  v_month date;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if p_days is null or p_days not in (7, 30, 90) then raise exception 'invalid arguments' using errcode = '22023'; end if;
  if not (p_organization_id in (select private.my_org_ids())) or not private.shop_org_ok(p_organization_id) then
    return jsonb_build_object('ok', false, 'code', 'organization_not_found');
  end if;
  v_from := v_today - (p_days - 1);
  v_month := date_trunc('month', v_today)::date;
  return (
    with o as (
      select x.id, x.total_cents, (x.created_at at time zone 'utc')::date as day
        from public.orders x where x.organization_id = p_organization_id and x.status <> 'cancelled'
    )
    select jsonb_build_object('ok', true,
      'month_cents', (select coalesce(sum(total_cents), 0) from o where day >= v_month),
      'last_month_cents', (select coalesce(sum(total_cents), 0) from o where day >= (v_month - interval '1 month')::date and day <= least((v_today - interval '1 month')::date, v_month - 1)),
      'order_count', (select count(*) from o),
      'period_cents', (select coalesce(sum(total_cents), 0) from o where day >= v_from),
      'previous_cents', (select coalesce(sum(total_cents), 0) from o where day >= v_from - p_days and day < v_from),
      'series', (select jsonb_agg(jsonb_build_object('day', d::date, 'cents', (select coalesce(sum(total_cents), 0) from o where o.day = d::date)) order by d)
                   from generate_series(v_from::timestamp, v_today::timestamp, interval '1 day') d),
      'top_products', (select coalesce(jsonb_agg(to_jsonb(t) order by t.cents desc), '[]'::jsonb) from (
          select p.slug, i.product_name as name, i.spec, sum(i.quantity) as units, sum(i.line_total_cents) as cents
            from o join public.order_items i on i.order_id = o.id join public.product_variants v on v.id = i.variant_id join public.products p on p.id = v.product_id
           where o.day >= v_from
           group by p.slug, i.product_name, i.spec order by sum(i.line_total_cents) desc limit 4) t),
      'recent', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb) from (
          select x.id as order_id, x.order_number, x.status, x.total_cents, x.created_at, (select count(*) from public.order_items i where i.order_id = x.id) as items
            from public.orders x where x.organization_id = p_organization_id order by x.created_at desc limit 5) r))
  );
end;
$$;

revoke all on function public.rpc_customer_dashboard(uuid, integer) from public, anon, authenticated, service_role;
grant execute on function public.rpc_customer_dashboard(uuid, integer) to authenticated;
