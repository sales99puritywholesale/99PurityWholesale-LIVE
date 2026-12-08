import 'server-only';
import { z } from 'zod';
import { call } from '@/lib/portal/rpc-call';

const n = z.number().int();
const totals = z.object({ sales_cents: n, orders: n, cancelled: n, accrued_cents: n });
const schema = z.object({
  current: totals, previous: totals,
  daily: z.array(z.object({ day: z.string(), sales_cents: n })),
  categories: z.array(z.object({ category: z.string(), total_cents: n })),
  products: z.array(z.object({ product_name: z.string(), spec: z.string(), sku: z.string(), quantity: n, total_cents: n })),
  orders: z.array(z.object({ order_number: z.string(), organization_name: z.string(), placed_on: z.string(), status: z.string(), total_cents: n })),
  payouts: z.array(z.object({ paid_on: z.string(), organization_name: z.string(), method: z.string(), reference: z.string().nullable(), amount_cents: n })),
});
export type ReportDashboard = z.infer<typeof schema>;
export const adminReportDashboard = (from: string, to: string) => call('rpc_admin_report_dashboard', { p_from: from, p_to: to }, schema);
