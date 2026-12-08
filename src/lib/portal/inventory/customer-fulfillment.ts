import 'server-only';
import { z } from 'zod';
import { createPortalServerClient } from '@/portal/db/server';
import type { ListQuery } from '../commerce/list-query';

const n = z.number().int().nonnegative();
const counts = z.object({ all: n, processing: n, shipped: n, delivered: n, cancelled: n });
const status = z.enum(['pending', 'queued', 'allocated', 'picked', 'packed', 'ready', 'shipped', 'delivered', 'cancelled']);
const page = z.object({
  ok: z.literal(true), matching: n, counts, totals: counts,
  orders: z.array(z.object({
    id: z.string().uuid(), order_number: z.string(), external_ref: z.string(), status, sandbox: z.boolean(), created_at: z.string(), destination: z.string(), items: n,
    carrier: z.string().nullable(), tracking_number: z.string().nullable(),
  })),
});
export type FulfillmentPage = Omit<z.infer<typeof page>, 'ok'>;

const extra = z.object({
  ok: z.literal(true), recipient: z.record(z.string(), z.unknown()),
  lines: z.array(z.object({ sku: z.string(), name: z.string().nullable(), spec: z.string().nullable(), quantity: n, lots: z.array(z.object({ lot_number: z.string(), expires_on: z.string().nullable(), qty: n })) })),
});

/** Null when the database cannot answer (including before its migration has been run). */
async function ask<S extends z.ZodTypeAny>(fn: string, args: Record<string, unknown>, schema: S): Promise<z.infer<S> | null> {
  try {
    const { data, error } = await createPortalServerClient().rpc(fn, args);
    const parsed = error ? null : schema.safeParse(data);
    return parsed?.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export const fulfillmentPage = (organizationId: string, query: ListQuery, size = 10) => ask('rpc_customer_fulfillment_page', {
  p_organization_id: organizationId, p_tab: query.tab, p_q: query.q || null, p_from: query.from || null, p_to: query.to || null, p_page: query.page, p_size: size,
}, page);
export const fulfillmentExtra = (organizationId: string, id: string) => ask('rpc_customer_fulfillment_extra', { p_organization_id: organizationId, p_id: id }, extra);
