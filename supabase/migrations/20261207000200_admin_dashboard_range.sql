-- 20261207000200_admin_dashboard_range.sql
-- Read-only figures for the admin overview over any date range (at most 366 days), summed in the database so the result does not depend on how many invoices or
-- payments exist: invoiced and collected per day, their totals, and the applications decided in the range.
-- Gated like rpc_admin_dashboard: a verified staff session with org.read; money only with org.billing.read, applications only with applications.read.basic.
-- Writes nothing (a denied call is audited by the gate, as for every staff RPC). Dates are UTC days. "Collected" is dated by the confirmation (reviewed_at), the same
-- basis rpc_admin_dashboard uses for its 30 day figure.
create function public.rpc_admin_dashboard_range(p_from date, p_to date) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_gate text;
  v_fin  boolean := private.has_capability('org.billing.read');
  v_app  boolean := private.has_capability('applications.read.basic');
  v_series jsonb := null;
  v_apps   jsonb := null;
  v_inv_count integer := 0;
begin
  v_gate := private.staff_gate('org.read', 'staff.dashboard.range', false, 'dashboard', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_from is null or p_to is null or p_from > p_to or p_to - p_from > 365 then
    return jsonb_build_object('ok', false, 'code', 'invalid_input');
  end if;

  if v_fin then
    select coalesce(jsonb_agg(jsonb_build_object('day', g.d, 'invoiced_cents', coalesce(i.amt, 0), 'collected_cents', coalesce(p.amt, 0)) order by g.d), '[]'::jsonb)
      into v_series
      from (select gs::date as d from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') as gs) g
      left join (select (x.issued_at at time zone 'utc')::date as d, sum(x.total_cents)::bigint as amt
                   from public.invoices x
                  where x.status <> 'void' and (x.issued_at at time zone 'utc')::date between p_from and p_to group by 1) i on i.d = g.d
      left join (select (y.reviewed_at at time zone 'utc')::date as d, sum(y.confirmed_cents)::bigint as amt
                   from public.payments y
                  where y.status = 'confirmed' and (y.reviewed_at at time zone 'utc')::date between p_from and p_to group by 1) p on p.d = g.d;
    select count(*)::int into v_inv_count from public.invoices x
     where x.status <> 'void' and (x.issued_at at time zone 'utc')::date between p_from and p_to;
  end if;

  if v_app then
    v_apps := jsonb_build_object(
      'approved', (select count(*)::int from public.organization_applications a where a.status = 'approved' and (a.reviewed_at at time zone 'utc')::date between p_from and p_to),
      'rejected', (select count(*)::int from public.organization_applications a where a.status = 'rejected' and (a.reviewed_at at time zone 'utc')::date between p_from and p_to));
  end if;

  return jsonb_build_object('ok', true, 'series', v_series, 'invoiced_count', v_inv_count, 'applications', v_apps);
end;
$$;

revoke all on function public.rpc_admin_dashboard_range(date, date) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_dashboard_range(date, date) to authenticated;
