-- Staff can add a product with its first variant, and add variants to an existing product.

create function public.rpc_admin_product_create(p_name text, p_slug text, p_category text, p_spec text, p_sku text, p_base_cents integer, p_min_cents integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_id    uuid;
begin
  v_gate := private.staff_gate('org.manage', 'staff.product.create', false, 'product', null);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_name is null or p_slug is null or p_category is null or p_spec is null or p_sku is null
     or (p_base_cents is not null and p_base_cents not between 1 and 100000000) or (p_min_cents is not null and p_min_cents not between 1 and 100000000) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('shop:pricing', 0));
  if exists (select 1 from public.products p where p.slug = p_slug) then return jsonb_build_object('ok', false, 'code', 'product_exists'); end if;
  if exists (select 1 from public.product_variants v where v.sku = p_sku) then return jsonb_build_object('ok', false, 'code', 'sku_exists'); end if;
  insert into public.products (slug, name, category, content_managed_by) values (p_slug, btrim(p_name), p_category, 'admin') returning id into v_id;
  insert into public.product_variants (product_id, spec, sku, base_price_cents, min_price_cents) values (v_id, btrim(p_spec), p_sku, p_base_cents, p_min_cents);
  perform private.write_audit(v_actor, 'staff', 'staff.product.create', 'success', null, 'product', v_id::text, jsonb_build_object('slug', p_slug, 'sku', p_sku));
  return jsonb_build_object('ok', true, 'code', 'created');
end;
$$;

create function public.rpc_admin_variant_add(p_product_id uuid, p_spec text, p_sku text, p_base_cents integer, p_min_cents integer) returns jsonb
language plpgsql volatile security definer set search_path = ''
as $$
declare
  v_actor uuid := (select auth.uid());
  v_gate  text;
  v_id    uuid;
begin
  v_gate := private.staff_gate('org.manage', 'staff.variant.add', false, 'product', p_product_id::text);
  if v_gate <> 'ok' then return jsonb_build_object('ok', false, 'code', v_gate); end if;
  if p_product_id is null or p_spec is null or p_sku is null
     or (p_base_cents is not null and p_base_cents not between 1 and 100000000) or (p_min_cents is not null and p_min_cents not between 1 and 100000000) then
    raise exception 'invalid arguments' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('shop:pricing', 0));
  if not exists (select 1 from public.products p where p.id = p_product_id) then return jsonb_build_object('ok', false, 'code', 'product_not_found'); end if;
  if exists (select 1 from public.product_variants v where v.sku = p_sku) then return jsonb_build_object('ok', false, 'code', 'sku_exists'); end if;
  if exists (select 1 from public.product_variants v where v.product_id = p_product_id and v.spec = btrim(p_spec)) then return jsonb_build_object('ok', false, 'code', 'variant_exists'); end if;
  insert into public.product_variants (product_id, spec, sku, base_price_cents, min_price_cents) values (p_product_id, btrim(p_spec), p_sku, p_base_cents, p_min_cents) returning id into v_id;
  perform private.write_audit(v_actor, 'staff', 'staff.variant.add', 'success', null, 'product_variant', v_id::text, jsonb_build_object('sku', p_sku));
  return jsonb_build_object('ok', true, 'code', 'created');
end;
$$;

revoke all on function public.rpc_admin_product_create(text, text, text, text, text, integer, integer), public.rpc_admin_variant_add(uuid, text, text, integer, integer) from public, anon, authenticated, service_role;
grant execute on function public.rpc_admin_product_create(text, text, text, text, text, integer, integer), public.rpc_admin_variant_add(uuid, text, text, integer, integer) to authenticated;
