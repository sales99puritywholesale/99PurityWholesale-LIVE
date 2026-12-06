// Generates supabase/review/p10b/20261201000200_p10b_price_sheet_catalog.sql from the "99 Purity Wholesale - Fulfillment Pick & Pack" price sheet below.
// OFFLINE: it only writes one SQL file; it never connects to a database. The SQL is NOT applied by this script.
// Rules agreed with the owner: every sheet line becomes a SINGLE-UNIT variant ("<strength>x1", price per unit, shipping not included); base price = floor (minimum selling price) = the
// sheet price; the existing 10-vial kit variants are left exactly as they are; every organization (existing and, via a trigger, future) gets every product that has a priced variant.
// Usage: node scripts/gen-pricesheet-seed.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const SPEC_X = '×';
// [slug, spec, dollars]  -- existing products (already in the catalog) keep their name/category untouched.
const existing = [
  ['retatrutide', '10mg', 22], ['retatrutide', '15mg', 26], ['retatrutide', '20mg', 31], ['retatrutide', '30mg', 33], ['retatrutide', '40mg', 40], ['retatrutide', '60mg', 50],
  ['tirzepatide', '10mg', 20], ['tirzepatide', '20mg', 24], ['tirzepatide', '30mg', 27], ['tirzepatide', '40mg', 30], ['tirzepatide', '60mg', 40],
  ['semaglutide', '10mg', 21], ['semaglutide', '20mg', 23], ['semaglutide', '30mg', 26],
  ['5-amino-1mq', '10mg', 20], ['5-amino-1mq', '50mg', 24],
  ['aod9604', '5mg', 24], ['aod9604', '10mg', 31],
  ['b12', '10mg', 18],
  ['bpc-157', '5mg', 17], ['bpc-157', '10mg', 20],
  ['tb-500', '5mg', 21], ['tb-500', '10mg', 27],
  ['bpc-5mg-tb-5mg', '5mg+5mg', 24], ['bpc-10mg-tb-10mg', '10mg+10mg', 30],
  ['klow-blend', '80mg', 35],
  ['kpv', '5mg', 18], ['kpv', '10mg', 21],
  ['vip', '5mg', 24], ['vip', '10mg', 27],
  ['cjc-1295-no-dac', '5mg', 22], ['cjc-1295-no-dac', '10mg', 26],
  ['cjc-1295-dac', '5mg', 29], ['cjc-1295-dac', '10mg', 31],
  ['cjc-1295-ipam', '10mg+10mg', 24],
  ['ipamorelin', '5mg', 18], ['ipamorelin', '10mg', 20],
  ['sermorelin-acetate', '5mg', 20], ['sermorelin-acetate', '10mg', 23],
  ['tesamorelin', '10mg', 26], ['tesamorelin', '20mg', 38],
  ['nad', '500mg', 22], ['nad', '1000mg', 27],
  ['epithalon', '10mg', 18], ['epithalon', '50mg', 33],
  ['glutathione', '600mg', 19], ['glutathione', '1500mg', 22],
  ['ss-31', '10mg', 23], ['ss-31', '50mg', 41],
  ['mots-c', '10mg', 19], ['mots-c', '20mg', 26], ['mots-c', '40mg', 36],
  ['semax', '5mg', 17], ['semax', '10mg', 20],
  ['selank', '5mg', 17], ['selank', '10mg', 21],
  ['semax-selank-blend', '10mg+10mg', 23],
  ['adamax', '10mg', 26],
  ['dsip', '5mg', 18], ['dsip', '10mg', 21],
  ['ghk-cu', '50mg', 16], ['ghk-cu', '100mg', 18],
  ['glow-blend', '70mg', 32],
  ['kisspeptin', '5mg', 21], ['kisspeptin', '10mg', 24],
  ['cagrilintide', '5mg', 26], ['cagrilintide', '10mg', 29],
  ['ll37', '5mg', 24], ['ll37', '10mg', 29],
  ['snap-8', '10mg', 19],
  ['thymosin-alpha-1', '10mg', 29],
  ['bac-water', '3ml', 5], ['bac-water', '10ml', 6],
];

// New products: [slug, name, category, cas|null, [[spec, dollars], ...]]
const created = [
  ['tesamorelin-ipamorelin', 'Tesamorelin + Ipamorelin', 'growth-factor-research', null, [['5mg+5mg', 30]]],
  ['ara-290', 'ARA-290', 'recovery-research', '1208243-50-8', [['10mg', 24]]],
  ['pinealon', 'Pinealon', 'cellular-health-research', null, [['10mg', 23]]],
  ['ahk-cu', 'AHK-Cu', 'cellular-health-research', '682809-81-0', [['50mg', 18], ['100mg', 20]]],
  ['melanotan-ii', 'Melanotan II', 'metabolic-research', null, [['10mg', 19]]],
  ['melanotan-1', 'Melanotan 1', 'metabolic-research', '75921-69-6', [['10mg', 21]]],
  ['pt-141', 'PT-141', 'metabolic-research', null, [['10mg', 19]]],
  ['oxytocin', 'Oxytocin', 'metabolic-research', null, [['5mg', 20], ['10mg', 22]]],
  ['ampk-capsules', 'AMPK Capsules', 'capsules', null, [['60ct', 49]]],
  ['super-nad-capsules', 'Super NAD+ Capsules', 'capsules', null, [['60ct', 53]]],
  ['bpc-157-aminos-capsules', 'BPC-157 w/ Aminos Capsules', 'capsules', null, [['60ct', 42]]],
  ['micellular-livergenix-capsules', 'Micellular LiverGenix+ Capsules', 'capsules', null, [['60ct', 38]]],
  ['wolverine-elite-capsules', 'Wolverine Elite+ Capsules', 'capsules', null, [['60ct', 72]]],
  ['gonadorelin-elite-capsules', 'Gonadorelin Elite+ Capsules', 'capsules', null, [['20ct', 61]]],
  ['vitamax-regener8-capsules', 'Vitamax Regener8 Capsules', 'capsules', null, [['60ct', 38]]],
  ['zazen-st-capsules', 'Zazen-ST Capsules', 'capsules', null, [['90ct', 31]]],
  ['male-ultra-elite-capsules', 'Male Ultra Elite+ Capsules', 'capsules', null, [['60ct', 61]]],
  ['needles-31g', 'Needles 31G 5/16 in (10 pack)', 'essentials', null, [['10pk', 4]]],
];

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sku = (slug, spec) => `${slug}-${spec}${SPEC_X}1`.toUpperCase().replace(SPEC_X.toUpperCase(), 'X').replace(/\+/g, 'P').replace(/[^A-Z0-9-]/g, '');
const rows = [...existing, ...created.flatMap(([slug, , , , v]) => v.map(([spec, d]) => [slug, spec, d]))];
const seen = new Set();
for (const [slug, spec] of rows) {
  const k = `${slug}|${spec}`;
  if (seen.has(k)) throw new Error(`duplicate ${k}`);
  seen.add(k);
}
const slugs = [...new Set(rows.map((r) => r[0]))];
const variantLines = rows.map(([slug, spec, d]) => `(${q(slug)}, ${q(`${spec}${SPEC_X}1`)}, ${q(sku(slug, spec))}, ${d * 100})`);
const skus = variantLines.map((l) => l.split(', ')[2]);
if (new Set(skus).size !== skus.length) throw new Error('duplicate sku');
for (const s of skus) if (!/^'[A-Z0-9][A-Z0-9._-]{2,63}'$/.test(s)) throw new Error(`bad sku ${s}`);

const productLines = created.map(([slug, name, cat, cas]) => `(${q(slug)}, ${q(name)}, ${q(cat)}, ${cas ? q(cas) : 'null'}, 'Laboratory use only.')`);

const sql = `-- P10b: price-sheet catalog load (DRAFT, offline review; NOT APPLIED to any database). GENERATED by scripts/gen-pricesheet-seed.mjs - edit the script, not this file.
-- Source: "99 Purity Wholesale - Fulfillment Pick & Pack" price sheet (out-the-door price per unit; shipping NOT included; fulfillment includes labeling and pick-and-pack).
-- ${rows.length} single-unit variants (spec "<strength>${SPEC_X}1") across ${slugs.length} products, ${created.length} of them new. base_price_cents = min_price_cents = the sheet price (the floor equals the price).
-- Existing 10-vial kit variants and every existing price, status and product text are NOT touched. Re-running is safe: new SKUs only (on conflict do nothing), nothing deleted.
-- ACCESS: every organization gets every active product that has a priced active variant, now (section 3) and for organizations created later (section 4, an insert trigger).
-- Prices are integer cents; markup rules, if any, still apply on top and can never go below the floor.

-- 1. New products ------------------------------------------------------------------------------------------------------------------------
insert into public.products (slug, name, category, cas, description) values
${productLines.join(',\n')}
on conflict (slug) do nothing;

-- 2. Single-unit variants with prices ------------------------------------------------------------------------------------------------------
insert into public.product_variants (product_id, spec, sku, base_price_cents, min_price_cents)
select p.id, v.spec, v.sku, v.cents, v.cents
  from (values
${variantLines.join(',\n')}
  ) as v(slug, spec, sku, cents)
  join public.products p on p.slug = v.slug
on conflict (sku) do nothing;

-- 3. Assign to every existing organization ---------------------------------------------------------------------------------------------------
insert into public.organization_products (organization_id, product_id)
select o.id, p.id
  from public.organizations o
 cross join public.products p
 where p.status = 'active'
   and exists (select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active' and v.base_price_cents is not null and v.min_price_cents is not null)
on conflict (organization_id, product_id) do nothing;

-- 4. New organizations get the catalog automatically -------------------------------------------------------------------------------------------
create function private.assign_catalog_to_new_organization() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.organization_products (organization_id, product_id)
  select new.id, p.id
    from public.products p
   where p.status = 'active'
     and exists (select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active' and v.base_price_cents is not null and v.min_price_cents is not null)
  on conflict (organization_id, product_id) do nothing;
  return new;
end;
$$;
revoke all on function private.assign_catalog_to_new_organization() from public, anon, authenticated, service_role;
create trigger organizations_assign_catalog after insert on public.organizations for each row execute function private.assign_catalog_to_new_organization();

-- 5. Self-check (aborts the whole transaction if anything is off) ----------------------------------------------------------------------------
do $$
declare
  v_missing int;
  v_wrong   int;
begin
  select count(*) into v_missing from (values ${slugs.map((s) => `(${q(s)})`).join(', ')}) as s(slug) where not exists (select 1 from public.products p where p.slug = s.slug);
  if v_missing <> 0 then raise exception 'price sheet: % product(s) missing', v_missing; end if;
  select count(*) into v_wrong from public.product_variants v where v.sku like '%X1' and (v.base_price_cents is null or v.min_price_cents is distinct from v.base_price_cents) and v.created_at > now() - interval '1 minute';
  if v_wrong <> 0 then raise exception 'price sheet: % variant(s) with an unset or unequal price', v_wrong; end if;
  if not exists (select 1 from pg_trigger t where t.tgname = 'organizations_assign_catalog' and not t.tgisinternal) then raise exception 'price sheet: trigger missing'; end if;
  if (select count(*) from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace where n.nspname = 'private' and pr.proname = 'assign_catalog_to_new_organization'
        and pr.prosecdef and exists (select 1 from unnest(pr.proconfig) c where c in ('search_path=', 'search_path=""')) ) <> 1 then raise exception 'price sheet: trigger function must be security definer with an empty search_path'; end if;
end;
$$;
`;
mkdirSync('supabase/review/p10b', { recursive: true });
writeFileSync('supabase/review/p10b/20261201000200_p10b_price_sheet_catalog.sql', sql.replace(/\r\n/g, '\n'), 'utf8');
console.log(`wrote ${rows.length} variants, ${slugs.length} products (${created.length} new)`);

// ------------------------------------------------------------------------------------------------------------------------------------------------ p10c: remove everything that is not on the sheet
const keepList = skus.map((s) => s.replace(/'/g, '')).map((s) => `'${s}'`);
const del = `-- P10c: remove every catalog item that is NOT on the price sheet (DRAFT, offline review; NOT APPLIED). GENERATED by scripts/gen-pricesheet-seed.mjs.
-- KEEP: the ${keepList.length} single-unit variants of the price sheet (section 2 of p10b) and their products. REMOVE: every other variant and every product left without a variant.
-- A row that real history still points at (an order line, a customer's SKU mapping) cannot be deleted without destroying that history: such a variant (and its product, if nothing else is
-- left) is ARCHIVED instead, which hides it from every catalog and cart. Everything else is deleted, together with its customer assignments, product-specific markup rules and cart lines.
-- Each delete runs in its own sub-transaction, so a blocked delete leaves no half-removed rows behind.
do $$
declare
  keep    text[] := array[${keepList.join(', ')}];
  r       record;
  v_dv int := 0; v_av int := 0; v_dp int := 0; v_ap int := 0;
begin
  for r in select id from public.product_variants where sku <> all (keep) loop
    begin
      delete from public.cart_items where variant_id = r.id;
      delete from public.product_variants where id = r.id;
      v_dv := v_dv + 1;
    exception when foreign_key_violation then
      update public.product_variants set status = 'archived' where id = r.id and status <> 'archived';
      v_av := v_av + 1;
    end;
  end loop;
  for r in select p.id from public.products p where not exists (select 1 from public.product_variants v where v.product_id = p.id) loop
    begin
      delete from public.organization_products where product_id = r.id;
      delete from public.markup_rules where product_id = r.id;
      delete from public.products where id = r.id;
      v_dp := v_dp + 1;
    exception when foreign_key_violation then
      update public.products set status = 'archived' where id = r.id and status <> 'archived';
      v_ap := v_ap + 1;
    end;
  end loop;
  -- a product whose only remaining variants are archived is archived too
  update public.products p set status = 'archived'
   where p.status = 'active' and not exists (select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active');
  raise notice 'p10c: variants deleted %, archived %; products deleted %, archived (blocked) %', v_dv, v_av, v_dp, v_ap;

  -- self-check
  if (select count(*) from public.product_variants where sku = any (keep) and status = 'active' and base_price_cents is not null and min_price_cents = base_price_cents) <> ${keepList.length} then
    raise exception 'p10c: the ${keepList.length} sheet variants are not all present, active and priced'; end if;
  if exists (select 1 from public.product_variants where sku <> all (keep) and status = 'active') then raise exception 'p10c: an old variant is still active'; end if;
  if exists (select 1 from public.products p where p.status = 'active' and not exists (select 1 from public.product_variants v where v.product_id = p.id and v.status = 'active')) then raise exception 'p10c: an active product without an active variant remains'; end if;
end;
$$;
`;
writeFileSync('supabase/review/p10c/20261201000300_p10c_remove_old_catalog.sql', del.replace(/\r\n/g, '\n'), 'utf8');
console.log(`wrote p10c (keep ${keepList.length} skus)`);
