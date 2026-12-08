-- 20261207000800_admin_orders_paging.sql
-- Depends on 20261207000700. Moves the Orders list to the database: one page at a time, with the status tab, organization, status, fulfillment, search text and
-- sort applied THERE, so every order in the date range is reachable however many there are (no 500-row cut). Read-only; same gate as the existing order list (org.read).
--   * rpc_admin_orders_page : one page of orders for a date range and filters, plus how many orders match. Page size 1 to 5000 (5000 is for exporting).
--   * rpc_admin_orders_board: replaced (same name and signature): it no longer sends the order list, only the figures, the daily series and the organizations that have orders in the range.

create function public.rpc_admin_orders_page(p_from date, p_to date, p_group text, p_status text, p_org uuid, p_fulfillment text, p_q text, p_sort text, p_page integer, p_size integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate   text;
  v_group  text := coalesce(nullif(btrim(p_group), ''), 'all');
  v_status text := nullif(btrim(coalesce(p_status, '')), '');
  v_ful    text := coalesce(nullif(btrim(p_fulfillment), ''), 'all');
  v_sort   text := coalesce(nullif(btrim(p_sort), ''), 'newest');
  v_q      text := lower(btrim(coalesce(p_q, '')));
  v_page   integer := greatest(coalesce(p_page, 1), 1);
  v_size   integer := coalesce(p_size, 10);
  v_total  integer;
  v_rows   jsonb;
begin
  v_gate := private.staff_gate('org.read', 'staff.orders.page', false, 'orders', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_from is null or p_to is null or p_from > p_to or p_to - p_from > 365
     or v_group not in ('all', 'placed', 'processing', 'delivered', 'cancelled')
     or (v_status is not null and v_status not in ('placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'))
     or v_ful not in ('all', 'live', 'setup', 'none') or v_sort not in ('newest', 'oldest', 'high', 'low')
     or v_size not between 1 and 5000 or char_length(v_q) > 100 or v_page > 100000 then
    return jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;

  with r as (
      select o.id, o.order_number, o.status, o.total_cents, o.created_at, o.organization_id, g.name as gname, g.code as gcode, b.status as ful,
             count(*) over () as total,
             row_number() over (order by case when v_sort = 'high' then o.total_cents end desc nulls last, case when v_sort = 'low' then o.total_cents end asc nulls last,
                                         case when v_sort = 'oldest' then o.created_at end asc nulls last, case when v_sort = 'newest' then o.created_at end desc nulls last, o.id) as rn
        from public.orders o
        join public.organizations g on g.id = o.organization_id
        left join public.onboarding_instances b on b.organization_id = o.organization_id
       where (o.created_at at time zone 'utc')::date between p_from and p_to
         and (v_group = 'all' or (v_group = 'placed' and o.status = 'placed') or (v_group = 'processing' and o.status in ('confirmed', 'processing', 'shipped'))
              or (v_group = 'delivered' and o.status = 'delivered') or (v_group = 'cancelled' and o.status = 'cancelled'))
         and (v_status is null or o.status = v_status)
         and (p_org is null or o.organization_id = p_org)
         and (v_ful = 'all' or (v_ful = 'live' and b.status = 'live') or (v_ful = 'setup' and b.status = 'in_progress') or (v_ful = 'none' and b.status is null))
         and (v_q = '' or position(v_q in lower(o.order_number)) > 0 or position(v_q in lower(g.name)) > 0 or position(v_q in lower(g.code)) > 0)
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'order_id', x.id, 'order_number', x.order_number, 'status', x.status, 'total_cents', x.total_cents, 'created_at', x.created_at,
           'organization_id', x.organization_id, 'organization_name', x.gname, 'organization_code', x.gcode,
           'items', (select count(*)::int from public.order_items i where i.order_id = x.id), 'fulfillment', x.ful) order by x.rn), '[]'::jsonb),
         coalesce((select max(r.total) from r), 0)
    into v_rows, v_total
    from r x where x.rn > (v_page - 1) * v_size and x.rn <= v_page * v_size;
  return jsonb_build_object('ok', true, 'matched', v_total, 'page', v_page, 'size', v_size, 'orders', v_rows);
end;
$$;

create or replace function public.rpc_admin_orders_board(p_from date, p_to date) returns jsonb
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
    'total', v_cnt, 'value_cents', v_val, 'prev_total', v_pcnt, 'prev_value_cents', v_pval,
    'by_status', (select coalesce(jsonb_object_agg(s.status, s.n), '{}'::jsonb)
                    from (select o.status, count(*)::int as n from public.orders o where (o.created_at at time zone 'utc')::date between p_from and p_to group by o.status) s),
    'series', (select coalesce(jsonb_agg(jsonb_build_object('day', g.d, 'orders', coalesce(x.n, 0), 'value_cents', coalesce(x.v, 0)) order by g.d), '[]'::jsonb)
                 from (select gs::date as d from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') as gs) g
                 left join (select (o.created_at at time zone 'utc')::date as d, count(*)::int as n, sum(o.total_cents)::bigint as v
                              from public.orders o where (o.created_at at time zone 'utc')::date between p_from and p_to group by 1) x on x.d = g.d),
    'orgs', (select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'name', z.name, 'code', z.code) order by z.name), '[]'::jsonb)
               from (select distinct g.id, g.name, g.code from public.organizations g
                      where exists (select 1 from public.orders o where o.organization_id = g.id and (o.created_at at time zone 'utc')::date between p_from and p_to) limit 500) z));
end;
$$;

revoke all on function public.rpc_admin_orders_page(date, date, text, text, uuid, text, text, text, integer, integer) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_orders_page(date, date, text, text, uuid, text, text, text, integer, integer) to authenticated;
revoke all on function public.rpc_admin_orders_board(date, date) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_orders_board(date, date) to authenticated;
