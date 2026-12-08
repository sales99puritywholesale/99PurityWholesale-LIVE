import 'server-only';
import { z } from 'zod';
import { createPortalServerClient } from '@/portal/db/server';

const cents = z.coerce.number().int().nonnegative();
const schema = z.object({
  ok: z.literal(true),
  month_cents: cents, last_month_cents: cents, order_count: cents, period_cents: cents, previous_cents: cents,
  series: z.array(z.object({ day: z.string(), cents })),
  top_products: z.array(z.object({ slug: z.string(), name: z.string(), spec: z.string(), units: cents, cents })),
  recent: z.array(z.object({ order_id: z.string().uuid(), order_number: z.string(), status: z.string(), total_cents: cents, created_at: z.string(), items: cents })),
});
export type CustomerDashboard = z.infer<typeof schema>;

/** The signed-in member's dashboard figures. Null when the database cannot answer (including before its migration has been run); the database checks membership. */
export async function customerDashboard(organizationId: string, days: 7 | 30 | 90): Promise<CustomerDashboard | null> {
  try {
    const { data, error } = await createPortalServerClient().rpc('rpc_customer_dashboard', { p_organization_id: organizationId, p_days: days });
    const parsed = error ? null : schema.safeParse(data);
    return parsed?.success ? parsed.data : null;
  } catch {
    return null;
  }
}
