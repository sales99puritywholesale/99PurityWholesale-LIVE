import 'server-only';
import { call, done } from '../rpc-call';

/** Staff additions to the catalog (migration 20261207001600). */
export const adminProductCreate = (i: { name: string; slug: string; category: string; spec: string; sku: string; baseCents: number | null; floorCents: number | null }) =>
  call('rpc_admin_product_create', { p_name: i.name, p_slug: i.slug, p_category: i.category, p_spec: i.spec, p_sku: i.sku, p_base_cents: i.baseCents, p_min_cents: i.floorCents }, done);
export const adminVariantAdd = (i: { productId: string; spec: string; sku: string; baseCents: number | null; floorCents: number | null }) =>
  call('rpc_admin_variant_add', { p_product_id: i.productId, p_spec: i.spec, p_sku: i.sku, p_base_cents: i.baseCents, p_min_cents: i.floorCents }, done);
