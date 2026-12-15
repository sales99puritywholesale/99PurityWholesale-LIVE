'use server';

import { notifyOrderPlaced } from '@/lib/portal/notify';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/portal/auth';
import { checkoutSchema } from '@/lib/portal/commerce/schemas';
import { checkout } from '@/lib/portal/commerce/server';
import { emailNewInvoices, emailZellePayment } from '@/lib/portal/billing/invoice-email';
import { back } from '@/components/portal/commerce-ui';
import { isDemoMode } from '@/lib/portal/demo/config';
import { myPhone, saveMyPhone } from '@/lib/portal/profile-phone';
import { parsePhone } from '@/lib/portal/phone';
import { isUsState } from '@/lib/portal/us-states';

/** Checkout. The browser sends the organization id, the ship-to address and optional notes. NO price, total or line is accepted: the database rebuilds them from the cart. */
export async function checkoutAction(formData: FormData): Promise<void> {
  const user = await requireUser('/client/checkout');
  const text = (k: string) => String(formData.get(k) ?? '');
  const line2 = text('line2').trim();
  const notes = text('notes').trim();
  const parsed = checkoutSchema.safeParse({
    organizationId: text('organizationId'),
    shipTo: { name: text('name'), line1: text('line1'), ...(line2 ? { line2 } : {}), city: text('city'), region: text('region'), postal: text('postal'), country: text('country').toUpperCase(), phone: parsePhone(text('phone')) ?? '' },
    ...(notes ? { notes } : {}),
    idempotencyKey: text('idempotencyKey'),
  });
  if (!parsed.success || !isUsState(parsed.data.shipTo.region)) redirect(back('/client/checkout', { org: text('organizationId').slice(0, 36) }, { ok: false, code: 'invalid_response' }));
  const { organizationId, shipTo, notes: n, idempotencyKey } = parsed.data;
  if (!isDemoMode() && shipTo.phone && (await myPhone(user.id)) === null) await saveMyPhone(user.id, shipTo.phone);
  const r = await checkout(organizationId, shipTo, n, idempotencyKey);
  if (!r.ok) redirect(back('/client/checkout', { org: organizationId }, r));
  // one e-mail to the buyer (how to pay by Zelle); if it cannot be sent, the ordinary order and invoice e-mails go instead
  if (!(r.data as { replay?: boolean }).replay) {
    const sent = await emailZellePayment(organizationId, r.data.order_id);
    await notifyOrderPlaced(r.data.order_id, { customer: !sent });
    if (!sent) await emailNewInvoices({ orderId: r.data.order_id });
  }
  revalidatePath('/client', 'layout'); // the cart count in the header
  redirect(`/client/orders/${r.data.order_id}?org=${organizationId}&ok=1`);
}
