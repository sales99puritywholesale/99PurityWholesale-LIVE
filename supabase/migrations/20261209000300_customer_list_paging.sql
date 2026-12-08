-- The customer invoices and orders screens for organizations with a long history: filtering, search and paging happen here, and the totals cover every row.
-- Read only, members only (same gate as rpc_invoices_list). Nothing is returned that the customer does not already see.

create function public.rpc_customer_invoices_page(p_organization_id uuid, p_tab text default 'all', p_q text default null, p_from date default null, p_to date default null,
  p_page integer default 1, p_size integer default 10) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_q      text := lower(left(btrim(coalesce(p_q, '')), 60));
  v_size   integer := least(greatest(coalesce(p_size, 10), 1), 500);
  v_offset bigint := (least(greatest(coalesce(p_page, 1), 1), 100000) - 1)::bigint * least(greatest(coalesce(p_size, 10), 1), 500);
  v_out    jsonb;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if not (p_organization_id in (select private.my_org_ids())) or not private.shop_org_ok(p_organization_id) then
    return jsonb_build_object('ok', false, 'code', 'organization_not_found');
  end if;

  with mine as (
    select i.id, i.invoice_number, i.kind, o.order_number, i.status, i.total_cents, i.paid_cents, i.issued_at, i.due_at,
           i.status in ('open', 'partially_paid') as unpaid,
           i.status in ('open', 'partially_paid') and i.due_at < now() as overdue,
           floor(extract(epoch from (now() - i.due_at)) / 86400) as days_late
      from public.invoices i left join public.orders o on o.id = i.order_id
     where i.organization_id = p_organization_id
  ), hits as (   -- search and dates; the tab is applied afterwards so every tab can be counted
    select * from mine m
     where (p_from is null or (m.issued_at at time zone 'UTC')::date >= p_from)
       and (p_to is null or (m.issued_at at time zone 'UTC')::date <= p_to)
       and (v_q = '' or position(v_q in lower(m.invoice_number)) > 0
            or position(v_q in lower(coalesce(m.order_number, case m.kind when 'setup' then 'Setup fee' else 'Funding' end))) > 0)
  ), tabbed as (
    select * from hits f where case p_tab when 'unpaid' then f.unpaid when 'overdue' then f.overdue when 'paid' then f.status = 'paid' else true end
  ), page as (
    select * from tabbed order by issued_at desc, id limit v_size offset v_offset
  )
  select jsonb_build_object(
    'ok', true,
    'invoices', (select coalesce(jsonb_agg(jsonb_build_object('invoice_id', p.id, 'invoice_number', p.invoice_number, 'kind', p.kind, 'order_number', p.order_number, 'status', p.status,
                   'total_cents', p.total_cents, 'paid_cents', p.paid_cents, 'issued_at', p.issued_at, 'due_at', p.due_at,
                   'pending_payments', (select count(*) from public.payments y where y.invoice_id = p.id and y.status = 'reported')) order by p.issued_at desc, p.id), '[]'::jsonb) from page p),
    'matching', (select count(*) from tabbed),
    'counts', (select jsonb_build_object('all', count(*), 'unpaid', count(*) filter (where unpaid), 'overdue', count(*) filter (where overdue), 'paid', count(*) filter (where status = 'paid')) from hits),
    'totals', (select jsonb_build_object('count', count(*), 'amount_cents', coalesce(sum(total_cents) filter (where status <> 'void'), 0),
                 'paid_cents', coalesce(sum(paid_cents) filter (where status <> 'void'), 0), 'open_cents', coalesce(sum(total_cents - paid_cents) filter (where unpaid), 0),
                 'unpaid_count', count(*) filter (where unpaid)) from mine),
    'aging', (select jsonb_agg(jsonb_build_object('id', b.id, 'cents', coalesce(a.cents, 0), 'count', coalesce(a.n, 0)) order by b.ord)
                from (values (1, 'current'), (2, '1-30'), (3, '31-60'), (4, '61-90'), (5, '90+')) b(ord, id)
                left join (select case when days_late <= 0 then 'current' when days_late <= 30 then '1-30' when days_late <= 60 then '31-60' when days_late <= 90 then '61-90' else '90+' end as id,
                                  sum(total_cents - paid_cents) as cents, count(*) as n from mine where unpaid group by 1) a on a.id = b.id),
    'due', (select coalesce(jsonb_agg(jsonb_build_object('invoice_id', d.id, 'invoice_number', d.invoice_number, 'kind', d.kind, 'order_number', d.order_number,
              'balance_cents', d.total_cents - d.paid_cents, 'due_at', d.due_at) order by d.due_at, d.id), '[]'::jsonb)
              from (select * from mine where unpaid order by due_at, id limit 50) d),
    'payments', (select coalesce(jsonb_agg(jsonb_build_object('payment_id', r.id, 'invoice_id', r.invoice_id, 'invoice_number', r.invoice_number, 'method', r.method, 'status', r.status,
                   'cents', coalesce(r.confirmed_cents, r.claimed_cents), 'date', coalesce(r.received_on::timestamptz, r.sent_on::timestamptz, r.created_at), 'reference', r.reference) order by r.created_at desc), '[]'::jsonb)
                   from (select y.*, n.invoice_number from public.payments y join public.invoices n on n.id = y.invoice_id
                          where y.organization_id = p_organization_id order by y.created_at desc limit 8) r)
  ) into v_out;
  return v_out;
end;
$$;

create function public.rpc_customer_orders_page(p_organization_id uuid, p_tab text default 'all', p_q text default null, p_from date default null, p_to date default null,
  p_page integer default 1, p_size integer default 10) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_q      text := lower(left(btrim(coalesce(p_q, '')), 60));
  v_size   integer := least(greatest(coalesce(p_size, 10), 1), 500);
  v_offset bigint := (least(greatest(coalesce(p_page, 1), 1), 100000) - 1)::bigint * least(greatest(coalesce(p_size, 10), 1), 500);
  v_today  date := (now() at time zone 'UTC')::date;
  v_out    jsonb;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if not (p_organization_id in (select private.my_org_ids())) or not private.shop_org_ok(p_organization_id) then
    return jsonb_build_object('ok', false, 'code', 'organization_not_found');
  end if;

  with mine as (
    select o.id, o.order_number, o.status, o.total_cents, o.created_at, o.ship_to, (o.created_at at time zone 'UTC')::date as order_day
      from public.orders o where o.organization_id = p_organization_id
  ), hits as (
    select * from mine m
     where (p_from is null or m.order_day >= p_from) and (p_to is null or m.order_day <= p_to)
       and (v_q = '' or position(v_q in lower(m.order_number)) > 0
            or exists (select 1 from public.order_items i where i.order_id = m.id and (position(v_q in lower(i.product_name)) > 0 or position(v_q in lower(i.sku)) > 0)))
  ), tabbed as (
    select * from hits f where case p_tab when 'placed' then f.status = 'placed' when 'processing' then f.status in ('confirmed', 'processing')
      when 'shipped' then f.status = 'shipped' when 'delivered' then f.status = 'delivered' when 'cancelled' then f.status = 'cancelled' else true end
  ), page as (
    select * from tabbed order by created_at desc, id limit v_size offset v_offset
  )
  select jsonb_build_object(
    'ok', true,
    'orders', (select coalesce(jsonb_agg(jsonb_build_object(
        'order_id', o.id, 'order_number', o.order_number, 'status', o.status, 'total_cents', o.total_cents, 'created_at', o.created_at, 'ship_to', o.ship_to,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('slug', p.slug, 'name', i.product_name, 'spec', i.spec, 'sku', i.sku, 'quantity', i.quantity,
                          'unit_cents', i.unit_price_cents, 'line_cents', i.line_total_cents) order by i.product_name, i.spec), '[]'::jsonb)
                    from public.order_items i join public.product_variants v on v.id = i.variant_id join public.products p on p.id = v.product_id where i.order_id = o.id),
        'events', (select coalesce(jsonb_agg(jsonb_build_object('status', e.to_status, 'at', e.created_at) order by e.created_at), '[]'::jsonb) from public.order_events e where e.order_id = o.id),
        'invoice', (select jsonb_build_object('invoice_id', n.id, 'invoice_number', n.invoice_number, 'status', n.status) from public.invoices n where n.order_id = o.id)
      ) order by o.created_at desc, o.id), '[]'::jsonb) from page o),
    'matching', (select count(*) from tabbed),
    'counts', (select jsonb_build_object('all', count(*), 'placed', count(*) filter (where status = 'placed'), 'processing', count(*) filter (where status in ('confirmed', 'processing')),
                 'shipped', count(*) filter (where status = 'shipped'), 'delivered', count(*) filter (where status = 'delivered'), 'cancelled', count(*) filter (where status = 'cancelled')) from hits),
    'totals', (select jsonb_build_object('count', count(*), 'value_cents', coalesce(sum(total_cents) filter (where status <> 'cancelled'), 0),
                 'shipped', count(*) filter (where status = 'shipped'), 'delivered', count(*) filter (where status = 'delivered'),
                 'recent_count', count(*) filter (where status <> 'cancelled' and order_day > v_today - 30),
                 'before_count', count(*) filter (where status <> 'cancelled' and order_day <= v_today - 30 and order_day > v_today - 60),
                 'recent_cents', coalesce(sum(total_cents) filter (where status <> 'cancelled' and order_day > v_today - 30), 0),
                 'before_cents', coalesce(sum(total_cents) filter (where status <> 'cancelled' and order_day <= v_today - 30 and order_day > v_today - 60), 0)) from mine)
  ) into v_out;
  return v_out;
end;
$$;

revoke all on function public.rpc_customer_invoices_page(uuid, text, text, date, date, integer, integer), public.rpc_customer_orders_page(uuid, text, text, date, date, integer, integer)
  from public, anon, authenticated, service_role;
grant execute on function public.rpc_customer_invoices_page(uuid, text, text, date, date, integer, integer), public.rpc_customer_orders_page(uuid, text, text, date, date, integer, integer)
  to authenticated;
