-- Every organization gets every product automatically. A row in organization_products still decides what an organization sees, so staff can hide a product
-- from one organization (unpublishing deletes the row) and it stays hidden: rows are only added when an organization or a product is created.
-- A product with no price and floor is still not shown in any shop until it has both.

create function private.publish_all_to_new_org() returns trigger
language plpgsql volatile security definer set search_path = ''
as $$
begin
  insert into public.organization_products (organization_id, product_id) select new.id, p.id from public.products p on conflict do nothing;
  return null;
end;
$$;

create function private.publish_new_product_to_all() returns trigger
language plpgsql volatile security definer set search_path = ''
as $$
begin
  insert into public.organization_products (organization_id, product_id) select o.id, new.id from public.organizations o on conflict do nothing;
  return null;
end;
$$;

revoke all on function private.publish_all_to_new_org(), private.publish_new_product_to_all() from public, anon, authenticated, service_role;

create trigger organizations_publish_all after insert on public.organizations for each row execute function private.publish_all_to_new_org();
create trigger products_publish_to_all after insert on public.products for each row execute function private.publish_new_product_to_all();

-- once, for what already exists. This also brings back anything staff had hidden before this change.
insert into public.organization_products (organization_id, product_id)
  select o.id, p.id from public.organizations o cross join public.products p
  on conflict do nothing;
