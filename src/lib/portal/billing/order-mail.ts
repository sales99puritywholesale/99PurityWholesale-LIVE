import 'server-only';
import { z } from 'zod';
import { call } from '@/lib/portal/rpc-call';
import { adminOrderGet, orderGet } from '@/lib/portal/commerce/server';
import { packLabel } from '@/lib/portal/pack-label';
import { siteOrigin } from '@/lib/portal/site-origin';
import type { MailOrder } from '@/lib/mail/templates';
import { emailImage } from './email-image';
import { formatCents } from './invoices';
import { invoiceEmailTargets, type InvoiceEmailTarget } from './server';
import { addressBlock, senderBlock } from './zelle';

const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' });

/** What an invoice says about payment, in the buyer's words. */
function paymentStatus(t: InvoiceEmailTarget): NonNullable<MailOrder['status']> {
  if (t.status === 'paid') return { label: 'Paid', tone: 'ok' };
  if (t.status === 'partially_paid') return { label: 'Partially paid', tone: 'wait' };
  if (t.status === 'void') return { label: 'Cancelled, nothing due', tone: 'off' };
  return { label: 'Awaiting payment', tone: 'wait' };
}

/** The order an invoice belongs to; undefined for setup and funding invoices. */
export async function orderIdOf(invoiceId: string): Promise<string | undefined> {
  const r = await call('rpc_notify_context', { p_organization_id: null, p_order_id: null, p_invoice_id: invoiceId, p_payment_id: null, p_fo_id: null }, z.object({ order_id: z.string().nullable() }));
  return r.ok ? (r.data.order_id ?? undefined) : undefined;
}

/**
 * Everything a buyer's e-mail shows about one order. The buyer reads their own order; staff (status changes, payments) read it through the admin lookup.
 * Undefined when there is no order or it cannot be read: the e-mail is then sent without the order section.
 */
export async function orderMail(organizationId: string, orderId: string | null | undefined, invoice?: InvoiceEmailTarget): Promise<MailOrder | undefined> {
  if (!orderId) return undefined;
  try {
    const found = await orderGet(organizationId, orderId);
    let data = found.ok ? found.data : undefined;
    if (!data) {
      const staff = await adminOrderGet(orderId);
      if (!staff.ok) return undefined;
      data = staff.data;
    }
    let inv = invoice;
    if (!inv) {
      const r = await invoiceEmailTargets({ orderId });
      if (r.ok) inv = r.data.invoices[0];
    }
    const { order, items } = data;
    const origin = siteOrigin();
    const shipping = addressBlock(order.ship_to);
    const company = inv?.organization_name;
    return {
      number: order.order_number,
      date: day.format(new Date(order.created_at)),
      invoice: inv?.invoice_number,
      status: inv ? paymentStatus(inv) : undefined,
      method: 'Zelle',
      lines: items.map((i) => ({
        name: i.product_name, pack: packLabel(i.spec), quantity: i.quantity, unit: formatCents(i.unit_price_cents), total: formatCents(i.line_total_cents), image: emailImage(origin, i.sku, i.spec),
      })),
      subtotal: formatCents(order.subtotal_cents),
      shippingFee: order.total_cents > order.subtotal_cents ? formatCents(order.total_cents - order.subtotal_cents) : undefined,
      total: formatCents(order.total_cents),
      paid: inv && inv.paid_cents > 0 ? formatCents(inv.paid_cents) : undefined,
      balance: inv && inv.status !== 'void' && inv.total_cents > inv.paid_cents ? formatCents(inv.total_cents - inv.paid_cents) : undefined,
      // no separate billing address is collected, so the bill goes to the delivery address under the account's name
      billing: company && company !== order.ship_to.name ? `${company}\n${shipping}` : shipping,
      billingNote: 'Same as shipping address',
      shipping,
      from: senderBlock(),
    };
  } catch {
    return undefined;
  }
}
