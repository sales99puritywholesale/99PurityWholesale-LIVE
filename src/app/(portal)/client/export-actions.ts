'use server';

import { requireUser } from '@/lib/portal/auth';
import { customerInvoicesPage, customerOrdersPage } from '@/lib/portal/commerce/customer-orders';
import { INVOICE_TABS, ORDER_TABS, listQuery, type ListQuery } from '@/lib/portal/commerce/list-query';
import { INVOICE_STATUS_LABELS } from '@/lib/portal/billing/invoices';
import { isOrderStatus, STATUS_LABELS } from '@/lib/portal/commerce/orders';
import { uuid } from '@/lib/portal/commerce/schemas';

const SIZE = 500;
const MAX_PAGES = 20; // 10,000 rows

export type Export = { ok: boolean; rows: string[][]; truncated: boolean };
const FAILED: Export = { ok: false, rows: [], truncated: false };
const clean = (query: ListQuery, tabs: readonly string[]) => listQuery((k) => String((query as Record<string, unknown>)[k] ?? ''), tabs);

/** Every row matching the filters, for the CSV download. The database checks that the caller belongs to the organization. */
async function collect<T>(read: (page: number) => Promise<{ items: T[]; matching: number } | null>, row: (item: T) => string[]): Promise<Export> {
  const rows: string[][] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const r = await read(page);
    if (!r) return FAILED;
    rows.push(...r.items.map(row));
    if (rows.length >= r.matching || r.items.length === 0) return { ok: true, rows, truncated: false };
  }
  return { ok: true, rows, truncated: true };
}

export async function exportInvoicesAction(organizationId: string, query: ListQuery): Promise<Export> {
  await requireUser('/client/purchases');
  if (!uuid.safeParse(organizationId).success) return FAILED;
  const q = clean(query, INVOICE_TABS);
  return collect(
    async (page) => { const r = await customerInvoicesPage(organizationId, { ...q, page }, SIZE); return r && { items: r.invoices, matching: r.matching }; },
    (r) => [r.invoice_number, r.order_number ?? (r.kind === 'setup' ? 'Setup fee' : 'Funding'), r.issued_at.slice(0, 10), r.due_at.slice(0, 10), INVOICE_STATUS_LABELS[r.status],
      (r.total_cents / 100).toFixed(2), ((r.status === 'void' ? 0 : r.total_cents - r.paid_cents) / 100).toFixed(2)],
  );
}

export async function exportOrdersAction(organizationId: string, query: ListQuery): Promise<Export> {
  await requireUser('/client/orders');
  if (!uuid.safeParse(organizationId).success) return FAILED;
  const q = clean(query, ORDER_TABS);
  return collect(
    async (page) => { const r = await customerOrdersPage(organizationId, { ...q, page }, SIZE); return r && { items: r.orders, matching: r.matching }; },
    (o) => [o.order_number, o.created_at.slice(0, 10), isOrderStatus(o.status) ? STATUS_LABELS[o.status] : o.status, String(o.items.length), (o.total_cents / 100).toFixed(2), o.invoice?.invoice_number ?? ''],
  );
}
