-- The customer orders screen: the organization's latest 500 orders with their lines, status history, ship-to and invoice. Read only, members only (same gate as rpc_orders_list).
-- Only what the customer already sees elsewhere is returned: the selling price of each line, never the base price, floor or markup.

create function public.rpc_customer_orders(p_organization_id uuid) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'authentication required' using errcode = '42501'; end if;
  if not (p_organization_id in (select private.my_org_ids())) or not private.shop_org_ok(p_organization_id) then
    return jsonb_build_object('ok', false, 'code', 'organization_not_found');
  end if;
  return jsonb_build_object('ok', true, 'orders', (
    select coalesce(jsonb_agg(jsonb_build_object(
        'order_id', o.id, 'order_number', o.order_number, 'status', o.status, 'total_cents', o.total_cents, 'created_at', o.created_at, 'ship_to', o.ship_to,
        'items', (select coalesce(jsonb_agg(jsonb_build_object('slug', p.slug, 'name', i.product_name, 'spec', i.spec, 'sku', i.sku, 'quantity', i.quantity,
                          'unit_cents', i.unit_price_cents, 'line_cents', i.line_total_cents) order by i.product_name, i.spec), '[]'::jsonb)
                    from public.order_items i join public.product_variants v on v.id = i.variant_id join public.products p on p.id = v.product_id where i.order_id = o.id),
        'events', (select coalesce(jsonb_agg(jsonb_build_object('status', e.to_status, 'at', e.created_at) order by e.created_at), '[]'::jsonb) from public.order_events e where e.order_id = o.id),
        'invoice', (select jsonb_build_object('invoice_id', n.id, 'invoice_number', n.invoice_number, 'status', n.status) from public.invoices n where n.order_id = o.id)
      ) order by o.created_at desc), '[]'::jsonb)
    from (select * from public.orders x where x.organization_id = p_organization_id order by x.created_at desc limit 500) o));
end;
$$;

revoke all on function public.rpc_customer_orders(uuid) from public, anon, authenticated, service_role;
grant execute on function public.rpc_customer_orders(uuid) to authenticated;
