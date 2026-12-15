'use server';

import { cancelShipStationOrderById } from '@/lib/portal/shipstation-sync';
import { notifyCatalogUpdated, notifyMemberAdded, notifyOrderStatus } from '@/lib/portal/notify';
import { redirect } from 'next/navigation';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { markupRuleSchema, orderStatusSchema, orgProductSchema, setVariantPriceSchema, addVariantSchema, bulkPriceSchema, bulkStatusSchema, createProductSchema, uuid } from '@/lib/portal/commerce/schemas';
import { parseMarkupValue, parseUsdToCents } from '@/lib/portal/commerce/pricing';
import {
  adminMarkupRuleSet, adminOrderSetStatus, adminOrgCreate, adminOrgMemberAdd, adminOrgProductSet, adminProductSetStatus, adminShippingSet, adminVariantSetPrice,
} from '@/lib/portal/commerce/server';
import { adminProductCreate, adminVariantAdd } from '@/lib/portal/commerce/catalog-admin';
import { back } from '@/components/portal/commerce-ui';

/**
 * Staff actions of P3. Each one: (1) page-level gate (verified staff context holds the capability), (2) strict input validation, (3) the RPC, which re-checks
 * the verified staff session, the capability and (for prices, markups and organization creation) a FRESH step-up in the database and writes the audit row.
 * A "step_up_required" result is shown as a message; nothing here can raise a price or markup without the database agreeing.
 */
const str = (f: FormData, k: string) => String(f.get(k) ?? '');

export async function setVariantPriceAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/products', 'org.manage');
  const q = str(f, 'q').slice(0, 60);
  const baseText = str(f, 'base').trim();
  const floorText = str(f, 'floor').trim();
  const base = baseText === '' ? null : parseUsdToCents(baseText);
  const floor = floorText === '' ? null : parseUsdToCents(floorText);
  const parsed = setVariantPriceSchema.safeParse({ variantId: str(f, 'variantId'), baseCents: base, floorCents: floor });
  if (!parsed.success || (baseText !== '' && base === null) || (floorText !== '' && floor === null)) redirect(back('/hq-x7k4/products', { q }, { ok: false, code: 'invalid_response' }));
  const r = await adminVariantSetPrice(parsed.data.variantId, parsed.data.baseCents, parsed.data.floorCents);
  redirect(back('/hq-x7k4/products', { q }, r.ok ? { ok: true } : r));
}

export async function setProductStatusAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/products', 'org.manage');
  const q = str(f, 'q').slice(0, 60);
  const id = uuid.safeParse(str(f, 'productId'));
  const status = str(f, 'status');
  if (!id.success || (status !== 'active' && status !== 'archived')) redirect(back('/hq-x7k4/products', { q }, { ok: false, code: 'invalid_response' }));
  const r = await adminProductSetStatus(id.data, status as 'active' | 'archived');
  redirect(back('/hq-x7k4/products', { q }, r.ok ? { ok: true } : r));
}

export async function createOrgAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/pricing', 'org.manage');
  const name = str(f, 'name').trim();
  const code = str(f, 'code').trim().toUpperCase();
  if (name.length < 1 || name.length > 200 || !/^[A-Z0-9][A-Z0-9-]{2,19}$/.test(code)) redirect(back('/hq-x7k4/pricing', {}, { ok: false, code: 'invalid_response' }));
  const r = await adminOrgCreate(name, code);
  redirect(back('/hq-x7k4/pricing', {}, r.ok ? { ok: true } : r));
}

export async function addMemberAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/pricing', 'members.manage');
  const org = uuid.safeParse(str(f, 'organizationId'));
  const email = str(f, 'email').trim().toLowerCase();
  const role = str(f, 'role');
  if (!org.success || email.length < 3 || email.length > 254 || !/^[^@\s]+@[^@\s]+$/.test(email) || (role !== 'owner' && role !== 'member')) redirect(back('/hq-x7k4/pricing', {}, { ok: false, code: 'invalid_response' }));
  const r = await adminOrgMemberAdd(org.data, email, role as 'owner' | 'member');
  if (r.ok) await notifyMemberAdded(org.data, email);
  redirect(back(`/hq-x7k4/pricing/${org.data}`, {}, r.ok ? { ok: true } : r));
}

/** One markup rule (Aspen: organization or representative, percent or fixed, all products or one product, representative bounds on organization rules). Fresh step-up is enforced by the RPC. */
export async function setMarkupRuleAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/pricing', 'org.manage');
  const orgId = str(f, 'organizationId');
  const target = uuid.safeParse(orgId).success ? `/hq-x7k4/pricing/${orgId}` : '/hq-x7k4/pricing';
  const fail = (code: string): never => redirect(back(target, {}, { ok: false, code }));
  const type = str(f, 'type');
  if (type !== 'percent' && type !== 'fixed') return fail('invalid_response');
  const value = parseMarkupValue(type, str(f, 'value'));
  const optional = (name: string, t: 'percent' | 'fixed'): number | null | 'bad' => {
    const raw = str(f, name).trim();
    if (raw === '') return null;
    return parseMarkupValue(t, raw) ?? 'bad';
  };
  const kind = str(f, 'kind');
  const bounds = kind === 'organization' ? [optional('minPercent', 'percent'), optional('maxPercent', 'percent'), optional('minFixed', 'fixed'), optional('maxFixed', 'fixed')] : [null, null, null, null];
  if (value === null || bounds.includes('bad')) return fail('invalid_response');
  const product = str(f, 'productId').trim();
  const parsed = markupRuleSchema.safeParse({
    organizationId: orgId, kind, productId: product === '' ? null : product, type, valueE4: value,
    repMinPercentE4: bounds[0], repMaxPercentE4: bounds[1], repMinFixedE4: bounds[2], repMaxFixedE4: bounds[3], active: f.get('active') === 'on',
  });
  if (!parsed.success) return fail('invalid_response');
  const d = parsed.data;
  const r = await adminMarkupRuleSet({
    organizationId: d.organizationId, kind: d.kind, productId: d.productId, type: d.type, valueE4: d.valueE4,
    repMinPercentE4: d.repMinPercentE4, repMaxPercentE4: d.repMaxPercentE4, repMinFixedE4: d.repMinFixedE4, repMaxFixedE4: d.repMaxFixedE4, active: d.active,
  });
  redirect(back(`/hq-x7k4/pricing/${d.organizationId}`, {}, r.ok ? { ok: true } : r));
}

export async function setOrgProductAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/pricing', 'org.manage');
  const mode = str(f, 'mode');
  const q = str(f, 'q').slice(0, 60);
  const parsed = orgProductSchema.safeParse({
    organizationId: str(f, 'organizationId'), productId: str(f, 'productId'), assigned: mode !== 'unassign', available: mode === 'assign',
  });
  if (!parsed.success || !['assign', 'unassign', 'hide'].includes(mode)) redirect(back('/hq-x7k4/pricing', {}, { ok: false, code: 'invalid_response' }));
  const r = await adminOrgProductSet(parsed.data.organizationId, parsed.data.productId, parsed.data.assigned, parsed.data.available);
  redirect(back(`/hq-x7k4/pricing/${parsed.data.organizationId}`, { q }, r.ok ? { ok: true } : r));
}

export async function setShippingAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/products', 'org.manage');
  const text = str(f, 'shipping').replace(/^\$/, '').trim();
  // 0 is allowed (free shipping); an empty or unreadable amount is not
  const cents = text === '' ? undefined : /^0+(\.0{1,2})?$/.test(text) ? 0 : parseUsdToCents(text) ?? undefined;
  if (cents === undefined) redirect(back('/hq-x7k4/products', {}, { ok: false, code: 'invalid_response' }));
  const r = await adminShippingSet(cents);
  redirect(back('/hq-x7k4/products', {}, r.ok ? { ok: true } : r));
}

export async function setOrderStatusAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/orders', 'fulfillment.process');
  const note = str(f, 'note').trim();
  const parsed = orderStatusSchema.safeParse({ orderId: str(f, 'orderId'), to: str(f, 'to'), ...(note ? { note } : {}) });
  if (!parsed.success) redirect(back('/hq-x7k4/orders', {}, { ok: false, code: 'invalid_response' }));
  const r = await adminOrderSetStatus(parsed.data.orderId, parsed.data.to, parsed.data.note);
  if (r.ok) await notifyOrderStatus(parsed.data.orderId, parsed.data.to);
  if (r.ok && parsed.data.to === 'cancelled') await cancelShipStationOrderById(parsed.data.orderId);
  redirect(back(`/hq-x7k4/orders/${parsed.data.orderId}`, {}, r.ok ? { ok: true } : r));
}

const slugify = (v: string) => v.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');
const PRODUCTS = '/hq-x7k4/products';
/** '' means no price; undefined means it could not be read. */
const price = (text: string): number | null | undefined => (text.trim() === '' ? null : parseUsdToCents(text.trim()) ?? undefined);
const json = (text: string): unknown => { try { return JSON.parse(text); } catch { return null; } };
const variantFields = (f: FormData) => ({ spec: str(f, 'spec'), sku: str(f, 'sku').trim().toUpperCase(), baseCents: price(str(f, 'base')), floorCents: price(str(f, 'floor')) });

export async function createProductAction(f: FormData): Promise<void> {
  await requireStaffCapability(PRODUCTS, 'org.manage');
  const name = str(f, 'name').trim();
  const p = createProductSchema.safeParse({ name, slug: slugify(name), category: slugify(str(f, 'category')), ...variantFields(f) });
  if (!p.success) redirect(back(PRODUCTS, {}, { ok: false, code: 'invalid_response' }));
  const r = await adminProductCreate(p.data);
  redirect(back(PRODUCTS, {}, r.ok ? { ok: true } : r));
}

export async function addVariantAction(f: FormData): Promise<void> {
  await requireStaffCapability(PRODUCTS, 'org.manage');
  const p = addVariantSchema.safeParse({ productId: str(f, 'productId'), ...variantFields(f) });
  if (!p.success) redirect(back(PRODUCTS, {}, { ok: false, code: 'invalid_response' }));
  const r = await adminVariantAdd(p.data);
  redirect(back(PRODUCTS, {}, r.ok ? { ok: true } : r));
}

/** Everything is checked before the first price is written; a refusal stops the rest. */
export async function bulkPriceAction(f: FormData): Promise<void> {
  await requireStaffCapability(PRODUCTS, 'org.manage');
  const p = bulkPriceSchema.safeParse(json(str(f, 'items')));
  const items = p.success ? p.data.map((i) => setVariantPriceSchema.safeParse({ variantId: i.variantId, baseCents: price(i.base), floorCents: price(i.floor) })) : [];
  const ready = items.flatMap((i) => (i.success ? [i.data] : []));
  if (!p.success || ready.length !== items.length) redirect(back(PRODUCTS, {}, { ok: false, code: 'invalid_response' }));
  for (const i of ready) {
    const r = await adminVariantSetPrice(i.variantId, i.baseCents, i.floorCents);
    if (!r.ok) redirect(back(PRODUCTS, {}, r));
  }
  redirect(back(PRODUCTS, {}, { ok: true }));
}

export async function bulkProductStatusAction(f: FormData): Promise<void> {
  await requireStaffCapability(PRODUCTS, 'org.manage');
  const p = bulkStatusSchema.safeParse({ ids: json(str(f, 'ids')), status: str(f, 'status') });
  if (!p.success) redirect(back(PRODUCTS, {}, { ok: false, code: 'invalid_response' }));
  for (const id of p.data.ids) {
    const r = await adminProductSetStatus(id, p.data.status);
    if (!r.ok) redirect(back(PRODUCTS, {}, r));
  }
  redirect(back(PRODUCTS, {}, { ok: true }));
}

/** Publish, pause or unpublish many products for one organization; a refusal stops the rest. */
export async function bulkOrgProductAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/pricing', 'org.manage');
  const mode = str(f, 'mode');
  const org = uuid.safeParse(str(f, 'organizationId'));
  const ids = uuid.array().min(1).max(500).safeParse(json(str(f, 'ids')));
  if (!org.success || !ids.success || !['assign', 'unassign', 'hide'].includes(mode)) redirect(back('/hq-x7k4/pricing', {}, { ok: false, code: 'invalid_response' }));
  const target = `/hq-x7k4/pricing/${org.data}`;
  for (const id of ids.data) {
    const r = await adminOrgProductSet(org.data, id, mode !== 'unassign', mode === 'assign');
    if (!r.ok) redirect(back(target, {}, r));
  }
  redirect(back(target, {}, { ok: true }));
}

/** Sent only when staff ask for it, so publishing many products does not send many e-mails. */
export async function emailCatalogAction(f: FormData): Promise<void> {
  await requireStaffCapability('/hq-x7k4/pricing', 'org.manage');
  const org = uuid.safeParse(str(f, 'organizationId'));
  if (!org.success) redirect(back('/hq-x7k4/pricing', {}, { ok: false, code: 'invalid_response' }));
  await notifyCatalogUpdated(org.data);
  redirect(back(`/hq-x7k4/pricing/${org.data}`, { sent: String(Date.now()) }, { ok: true }));
}
