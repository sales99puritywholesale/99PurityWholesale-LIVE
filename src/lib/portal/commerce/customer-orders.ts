import 'server-only';
import { z } from 'zod';
import { createPortalServerClient } from '@/portal/db/server';
import type { ListQuery } from './list-query';

const cents = z.number().int().nonnegative();
const order = z.object({
  order_id: z.string().uuid(), order_number: z.string(), status: z.string(), total_cents: cents, created_at: z.string(),
  ship_to: z.record(z.string(), z.string()),
  items: z.array(z.object({ slug: z.string(), name: z.string(), spec: z.string(), sku: z.string(), quantity: z.number().int(), unit_cents: cents, line_cents: cents })),
  events: z.array(z.object({ status: z.string(), at: z.string() })),
  invoice: z.object({ invoice_id: z.string().uuid(), invoice_number: z.string(), status: z.string() }).nullable(),
});
export type CustomerOrder = z.infer<typeof order>;

const n = z.number().int().nonnegative();
const ordersPage = z.object({
  ok: z.literal(true), orders: z.array(order), matching: n,
  counts: z.object({ all: n, placed: n, processing: n, shipped: n, delivered: n, cancelled: n }),
  totals: z.object({ count: n, value_cents: n, shipped: n, delivered: n, recent_count: n, before_count: n, recent_cents: n, before_cents: n }),
});
export type OrdersPage = Omit<z.infer<typeof ordersPage>, 'ok'>;

const invoiceRow = z.object({
  invoice_id: z.string().uuid(), invoice_number: z.string(), kind: z.enum(['order', 'setup', 'funding']), order_number: z.string().nullable(),
  status: z.enum(['open', 'partially_paid', 'paid', 'void']), total_cents: cents, paid_cents: cents, issued_at: z.string(), due_at: z.string(), pending_payments: n,
});
const invoicesPage = z.object({
  ok: z.literal(true), invoices: z.array(invoiceRow), matching: n,
  counts: z.object({ all: n, unpaid: n, overdue: n, paid: n }),
  totals: z.object({ count: n, amount_cents: n, paid_cents: n, open_cents: n, unpaid_count: n }),
  aging: z.array(z.object({ id: z.string(), cents: n, count: n })),
  due: z.array(z.object({ invoice_id: z.string().uuid(), invoice_number: z.string(), kind: z.string(), order_number: z.string().nullable(), balance_cents: cents, due_at: z.string() })),
  payments: z.array(z.object({ payment_id: z.string().uuid(), invoice_id: z.string().uuid(), invoice_number: z.string(), method: z.string(), status: z.string(), cents, date: z.string(), reference: z.string().nullable() })),
});
export type InvoicesPage = Omit<z.infer<typeof invoicesPage>, 'ok'>;

/** Null when the database cannot answer (including before its migration has been run). */
async function listPage<S extends z.ZodTypeAny>(fn: string, schema: S, organizationId: string, query: ListQuery, size: number): Promise<z.infer<S> | null> {
  try {
    const { data, error } = await createPortalServerClient().rpc(fn, {
      p_organization_id: organizationId, p_tab: query.tab, p_q: query.q || null, p_from: query.from || null, p_to: query.to || null, p_page: query.page, p_size: size,
    });
    const parsed = error ? null : schema.safeParse(data);
    return parsed?.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export const customerOrdersPage = (organizationId: string, query: ListQuery, size = 10) => listPage('rpc_customer_orders_page', ordersPage, organizationId, query, size);
export const customerInvoicesPage = (organizationId: string, query: ListQuery, size = 10) => listPage('rpc_customer_invoices_page', invoicesPage, organizationId, query, size);
