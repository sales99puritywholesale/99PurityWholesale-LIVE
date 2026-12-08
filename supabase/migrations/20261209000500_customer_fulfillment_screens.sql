-- The customer fulfillment order screens: a filtered, paged list with the destination, and for one order the destination, product names and the lots it was filled from.
-- Read only, members only (same gate as rpc_fulfillment_orders_list). The destination is the address the customer sent with the order; no warehouse locations are returned.

create function public.rpc_customer_fulfillment_page(p_organization_id uuid, p_tab text default 'all', p_q text default null, p_from date default null, p_to date default null,
  p_page integer default 1, p_size integer default 10) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_q      text := lower(left(btrim(coalesce(p_q, '')), 60));
  v_size   integer := least(greatest(coalesce(p_size, 10), 1), 100);
  v_offset bigint := (least(greatest(coalesce(p_page, 1), 1), 100000) - 1)::bigint * least(greatest(coalesce(p_size, 10), 1), 100);
  v_out    jsonb;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if not (p_organization_id in (select private.my_org_ids())) or private.shop_org_ok(p_organization_id) is not true then
    return jsonb_build_object('ok', false, 'code', 'organization_not_found');
  end if;

  with mine as (
    select o.id, o.order_number, o.external_ref, o.status, o.is_sandbox, o.recipient, o.created_at,
           case when o.status in ('shipped', 'delivered', 'cancelled') then o.status else 'processing' end as grp
      from public.fulfillment_orders o where o.organization_id = p_organization_id
  ), hits as (
    select * from mine m
     where (p_from is null or (m.created_at at time zone 'UTC')::date >= p_from)
       and (p_to is null or (m.created_at at time zone 'UTC')::date <= p_to)
       and (v_q = '' or position(v_q in lower(m.order_number)) > 0 or position(v_q in lower(m.external_ref)) > 0
            or position(v_q in lower(coalesce(m.recipient ->> 'name', '') || ' ' || coalesce(m.recipient ->> 'city', ''))) > 0
            or exists (select 1 from public.fulfillment_order_lines l where l.order_id = m.id and position(v_q in lower(l.external_sku)) > 0))
  ), tabbed as (
    select * from hits h where p_tab not in ('processing', 'shipped', 'delivered', 'cancelled') or h.grp = p_tab
  ), page as (
    select * from tabbed order by created_at desc, id limit v_size offset v_offset
  )
  select jsonb_build_object(
    'ok', true,
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'order_number', p.order_number, 'external_ref', p.external_ref, 'status', p.status, 'sandbox', p.is_sandbox, 'created_at', p.created_at,
                 'destination', concat_ws(', ', p.recipient ->> 'name', p.recipient ->> 'city', p.recipient ->> 'region'),
                 'items', (select count(*) from public.fulfillment_order_lines l where l.order_id = p.id),
                 'carrier', s.carrier, 'tracking_number', s.tracking_number) order by p.created_at desc, p.id), '[]'::jsonb)
               from page p left join public.shipments s on s.order_id = p.id),
    'matching', (select count(*) from tabbed),
    'counts', (select jsonb_build_object('all', count(*), 'processing', count(*) filter (where grp = 'processing'), 'shipped', count(*) filter (where grp = 'shipped'),
                 'delivered', count(*) filter (where grp = 'delivered'), 'cancelled', count(*) filter (where grp = 'cancelled')) from hits),
    'totals', (select jsonb_build_object('all', count(*), 'processing', count(*) filter (where grp = 'processing'), 'shipped', count(*) filter (where grp = 'shipped'),
                 'delivered', count(*) filter (where grp = 'delivered'), 'cancelled', count(*) filter (where grp = 'cancelled')) from mine)
  ) into v_out;
  return v_out;
end;
$$;

create function public.rpc_customer_fulfillment_extra(p_organization_id uuid, p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_recipient jsonb;
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if not (p_organization_id in (select private.my_org_ids())) or private.shop_org_ok(p_organization_id) is not true then
    return jsonb_build_object('ok', false, 'code', 'organization_not_found');
  end if;
  select o.recipient into v_recipient from public.fulfillment_orders o where o.id = p_id and o.organization_id = p_organization_id;
  if not found then return jsonb_build_object('ok', false, 'code', 'order_not_found'); end if;
  return jsonb_build_object('ok', true, 'recipient', v_recipient, 'lines', (
    select coalesce(jsonb_agg(jsonb_build_object('sku', l.external_sku, 'name', coalesce(m.product_name, pr.name), 'spec', coalesce(m.spec, v.spec), 'quantity', l.quantity,
             'lots', (select coalesce(jsonb_agg(jsonb_build_object('lot_number', x.lot_number, 'expires_on', x.expires_on, 'qty', x.qty) order by x.lot_number), '[]'::jsonb)
                        from (select lo.lot_number, lo.expires_on, sum(r.qty)::int as qty
                                from public.inventory_reservations r join public.inventory_lots lo on lo.id = r.lot_id
                               where r.order_line_id = l.id and r.status <> 'released' group by lo.lot_number, lo.expires_on) x)) order by l.external_sku), '[]'::jsonb)
      from public.fulfillment_order_lines l
      join public.sku_mappings m on m.id = l.sku_mapping_id
      left join public.product_variants v on v.id = m.variant_id
      left join public.products pr on pr.id = v.product_id
     where l.order_id = p_id));
end;
$$;

revoke all on function public.rpc_customer_fulfillment_page(uuid, text, text, date, date, integer, integer), public.rpc_customer_fulfillment_extra(uuid, uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.rpc_customer_fulfillment_page(uuid, text, text, date, date, integer, integer), public.rpc_customer_fulfillment_extra(uuid, uuid)
  to authenticated;
