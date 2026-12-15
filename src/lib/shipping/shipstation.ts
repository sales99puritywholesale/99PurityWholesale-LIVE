import 'server-only';

/**
 * ShipStation: a paid and confirmed order is sent there as "awaiting shipment", ready for a label.
 * Keys come from SHIPSTATION_API_KEY / SHIPSTATION_API_SECRET (server only). Optional: SHIPSTATION_STORE_ID (default: the "99 Purity Wholesale Portal" store),
 * SHIPSTATION_ORDER_WEIGHT_OZ (default 8). The order number is the ShipStation orderKey, so sending an order twice updates it instead of duplicating it.
 */
const BASE = 'https://ssapi.shipstation.com';
const DEFAULT_STORE = 397518;

export type ShipStationResult = { ok: true; shipstationOrderId: number } | { ok: false; reason: string };

const country = (v: string | undefined): string | undefined => {
  const s = (v ?? '').trim();
  if (/^[a-z]{2}$/i.test(s)) return s.toUpperCase();
  if (/^(united states( of america)?|usa|u\.s\.a?\.?)$/i.test(s)) return 'US';
  return undefined;
};

export const shipStationConfigured = (): boolean => Boolean(process.env.SHIPSTATION_API_KEY && process.env.SHIPSTATION_API_SECRET);

/** What ShipStation needs to know about one paid order (amounts in cents). */
export type ShipStationOrder = {
  orderNumber: string; createdAt: string; shipTo: Readonly<Record<string, string | undefined>>; totalCents: number; shippingCents: number;
  items: readonly { sku: string; name: string; quantity: number; unitCents: number }[];
};

export async function sendOrderToShipStation(order: ShipStationOrder): Promise<ShipStationResult> {
  const key = process.env.SHIPSTATION_API_KEY;
  const secret = process.env.SHIPSTATION_API_SECRET;
  if (!key || !secret) return { ok: false, reason: 'not_configured' };
  const a = order.shipTo;
  const cc = country(a.country);
  if (!cc || !a.line1 || !a.city || !a.postal) return { ok: false, reason: 'address_incomplete' };
  const shipTo = { name: a.name || 'Customer', street1: a.line1, street2: a.line2 || null, city: a.city, state: a.region || null, postalCode: a.postal, country: cc, phone: a.phone || null, residential: false };
  const weightOz = Number(process.env.SHIPSTATION_ORDER_WEIGHT_OZ) > 0 ? Number(process.env.SHIPSTATION_ORDER_WEIGHT_OZ) : 8;
  const body = {
    orderNumber: order.orderNumber,
    orderKey: order.orderNumber,
    orderDate: order.createdAt,
    orderStatus: 'awaiting_shipment',
    billTo: shipTo,
    shipTo,
    items: order.items.map((i) => ({ sku: i.sku, name: i.name, quantity: i.quantity, unitPrice: i.unitCents / 100 })),
    amountPaid: order.totalCents / 100,
    shippingAmount: order.shippingCents / 100,
    weight: { value: weightOz, units: 'ounces' },
    advancedOptions: { storeId: Number(process.env.SHIPSTATION_STORE_ID) || DEFAULT_STORE },
    internalNotes: 'Sent from the 99 Purity Wholesale portal after payment.',
  };
  try {
    const res = await fetch(`${BASE}/orders/createorder`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}` },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    if (!res.ok) return { ok: false, reason: `shipstation_${res.status}` };
    const j = (await res.json()) as { orderId?: number };
    return typeof j.orderId === 'number' ? { ok: true, shipstationOrderId: j.orderId } : { ok: false, reason: 'shipstation_bad_response' };
  } catch {
    return { ok: false, reason: 'shipstation_unreachable' };
  }
}

export type ShipStationCancelResult = { ok: true; found: boolean } | { ok: false; reason: string };

/**
 * An order cancelled on the site is cancelled in ShipStation too. Not sent there (never paid) is fine. Already shipped or labelled in ShipStation: the order is left alone
 * and the reason says so, because a label has to be voided in ShipStation itself.
 */
export async function cancelOrderInShipStation(orderNumber: string): Promise<ShipStationCancelResult> {
  const key = process.env.SHIPSTATION_API_KEY;
  const secret = process.env.SHIPSTATION_API_SECRET;
  if (!key || !secret) return { ok: false, reason: 'not_configured' };
  const headers = { 'content-type': 'application/json', authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}` };
  const store = Number(process.env.SHIPSTATION_STORE_ID) || DEFAULT_STORE;
  try {
    const list = await fetch(`${BASE}/orders?storeId=${store}&orderNumber=${encodeURIComponent(orderNumber)}`, { headers, cache: 'no-store' });
    if (!list.ok) return { ok: false, reason: `shipstation_${list.status}` };
    const found = ((await list.json()) as { orders?: Record<string, unknown>[] }).orders?.find((o) => o.orderNumber === orderNumber);
    if (!found) return { ok: true, found: false };
    if (found.orderStatus === 'cancelled') return { ok: true, found: true };
    if (found.orderStatus !== 'awaiting_shipment' && found.orderStatus !== 'awaiting_payment' && found.orderStatus !== 'on_hold') return { ok: false, reason: `already_${String(found.orderStatus)}` };
    const res = await fetch(`${BASE}/orders/createorder`, { method: 'POST', headers, body: JSON.stringify({ ...found, orderStatus: 'cancelled' }), cache: 'no-store' });
    return res.ok ? { ok: true, found: true } : { ok: false, reason: `shipstation_${res.status}` };
  } catch {
    return { ok: false, reason: 'shipstation_unreachable' };
  }
}
