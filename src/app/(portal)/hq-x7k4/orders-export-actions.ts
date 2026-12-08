'use server';

import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { buildOrdersBoard } from '@/lib/portal/admin-ops/orders-board';
import { EXPORT_LIMIT, parseOrdersQuery, toFilter } from '@/lib/portal/admin-ops/orders-query';
import { parseRange } from '@/lib/portal/admin-ops/overview';

const STATUS_LABEL: Record<string, string> = { placed: 'Waiting Confirmation', confirmed: 'Confirmed', processing: 'In Processing', shipped: 'Shipped', delivered: 'Completed', cancelled: 'Cancelled' };
// A cell that starts with = + - or @ would be run as a formula by a spreadsheet: prefix it so it stays plain text.
const cell = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };

/** CSV of EVERY order that matches the current date range and filters (up to 5,000), not just the visible page. Same staff check and capability as the list itself. */
export async function exportOrdersCsvAction(input: Record<string, string>): Promise<{ ok: true; csv: string; count: number; capped: boolean; name: string } | { ok: false; code: string }> {
  await requireStaffCapability('/hq-x7k4/orders', 'org.read');
  const range = parseRange({ from: String(input.from ?? ''), to: String(input.to ?? '') });
  const q = parseOrdersQuery(input);
  const res = await buildOrdersBoard(range.from, range.to, toFilter({ ...q, page: 1 }, EXPORT_LIMIT));
  if (!res.ok) return { ok: false, code: res.code };
  const { orders, matched, limited } = res.data;
  const head = ['Order', 'Organization', 'Code', 'Placed (UTC)', 'Items', 'Total (USD)', 'Status', 'Fulfillment'];
  const body = orders.map((r) => [r.order_number, r.organization_name, r.organization_code, r.created_at, limited ? '' : r.items, (r.total_cents / 100).toFixed(2), STATUS_LABEL[r.status] ?? r.status, r.fulfillment === 'live' ? 'Live' : r.fulfillment === 'in_progress' ? 'In setup' : 'Not started'].map(cell).join(','));
  return { ok: true, csv: [head.map(cell).join(','), ...body].join('\r\n'), count: orders.length, capped: matched > orders.length, name: `orders-${range.from}-to-${range.to}.csv` };
}
