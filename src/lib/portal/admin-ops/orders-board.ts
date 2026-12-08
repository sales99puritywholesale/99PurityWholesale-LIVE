import 'server-only';
import { adminOrdersList } from '../commerce/server';
import { adminOrdersBoardRpc, adminOrdersPageRpc, type BoardOrderRow, type OrdersFilter } from './server';
import { DEFAULT_FILTER, matchesFilter, type OrdersQuery } from './orders-query';

export type OrdersBoard = {
  orders: BoardOrderRow[]; matched: number; page: number; size: number;
  total: number; valueCents: number; prevTotal: number; prevValueCents: number; byStatus: Record<string, number>;
  series: { day: string; orders: number; value_cents: number }[];
  orgs: { id: string; name: string; code: string }[];
  /** True when the database update is not installed yet: figures then come from the 100 most recent orders. */
  limited: boolean;
};
const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const day = (s: string) => s.slice(0, 10);
const SORT: Record<string, (a: BoardOrderRow, b: BoardOrderRow) => number> = {
  newest: (a, b) => b.created_at.localeCompare(a.created_at), oldest: (a, b) => a.created_at.localeCompare(b.created_at),
  high: (a, b) => b.total_cents - a.total_cents, low: (a, b) => a.total_cents - b.total_cents,
};

/** Everything the Orders screen shows for a date range and filters. A failure is returned as a code (the page says so; nothing is invented). */
export async function buildOrdersBoard(from: string, to: string, f: OrdersFilter): Promise<{ ok: true; data: OrdersBoard } | { ok: false; code: string }> {
  const [b, p] = await Promise.all([adminOrdersBoardRpc(from, to), adminOrdersPageRpc(from, to, f)]);
  if (b.ok && p.ok) {
    const d = b.data;
    return { ok: true, data: { orders: p.data.orders, matched: p.data.matched, page: p.data.page, size: p.data.size, total: d.total, valueCents: d.value_cents, prevTotal: d.prev_total, prevValueCents: d.prev_value_cents, byStatus: d.by_status, series: d.series, orgs: d.orgs, limited: false } };
  }
  const bad = !b.ok ? b.code : !p.ok ? p.code : '';
  if (bad === 'forbidden' || bad === 'step_up_required' || bad === 'invalid_input') return { ok: false, code: bad };

  // Fallback until the database updates (20261207000700 and 20261207000800) are applied: the 100 most recent orders, filtered here.
  const l = await adminOrdersList(null);
  if (!l.ok) return { ok: false, code: l.code };
  const days = Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY) + 1;
  const pt = iso(new Date(Date.parse(`${from}T00:00:00Z`) - DAY)), pf = iso(new Date(Date.parse(`${from}T00:00:00Z`) - days * DAY));
  const all: BoardOrderRow[] = l.data.orders.map((o) => ({ ...o, items: 0, fulfillment: null }));
  const inR = all.filter((o) => day(o.created_at) >= from && day(o.created_at) <= to);
  const prev = all.filter((o) => day(o.created_at) >= pf && day(o.created_at) <= pt);
  const byStatus: Record<string, number> = {};
  for (const o of inR) byStatus[o.status] = (byStatus[o.status] ?? 0) + 1;
  const series = Array.from({ length: days }, (_, i) => {
    const d = iso(new Date(Date.parse(`${from}T00:00:00Z`) + i * DAY));
    const m = inR.filter((o) => day(o.created_at) === d);
    return { day: d, orders: m.length, value_cents: m.reduce((s, o) => s + o.total_cents, 0) };
  });
  const q: OrdersQuery = { ...DEFAULT_FILTER, ...f };
  const hit = inR.filter((o) => matchesFilter(o, q)).sort(SORT[f.sort] ?? SORT.newest!);
  const orgs = [...new Map(inR.map((o) => [o.organization_id, { id: o.organization_id, name: o.organization_name, code: o.organization_code }])).values()].sort((a, c) => a.name.localeCompare(c.name));
  return {
    ok: true,
    data: {
      orders: hit.slice((f.page - 1) * f.size, f.page * f.size), matched: hit.length, page: f.page, size: f.size,
      total: inR.length, valueCents: inR.reduce((s, o) => s + o.total_cents, 0), prevTotal: prev.length, prevValueCents: prev.reduce((s, o) => s + o.total_cents, 0),
      byStatus, series, orgs, limited: true,
    },
  };
}
