import 'server-only';
import { z } from 'zod';
import { call } from '@/lib/portal/rpc-call';
import { formatCents } from '@/lib/portal/billing/invoices';
import { adminApiKeysList, adminIntegrationsList } from '@/lib/portal/integrations/server';
import { adminCustomersList } from '@/lib/portal/admin-ops/server';
import { adminCommissionOverview } from '@/lib/portal/aftersales/server';
import { formatRate } from '@/lib/portal/aftersales/model';
import { packLabel } from '@/lib/portal/pack-label';
import { sendOrderToShipStation } from '@/lib/shipping/shipstation';
import { adminOrderGet, adminOrgsList } from '@/lib/portal/commerce/server';
import { orderMail } from '@/lib/portal/billing/order-mail';
import { adminCertificatesList } from '@/lib/portal/aftersales/server';
import { adminReceiptGet, adminStockList } from '@/lib/portal/inventory/server';
import { stepDef } from '@/lib/portal/onboarding/steps';
import { siteOrigin } from '@/lib/portal/site-origin';
import { sendMail, teamRecipients, type MailStream } from '@/lib/mail/send';
import * as t from '@/lib/mail/templates';
import { withTemplate } from '@/lib/portal/mail-template';

/**
 * One function per event. Every one is best effort: it never throws, so a mail problem cannot undo or hide the action that triggered it.
 * Customer mail goes one message per person, from the address of its area. Team mail goes to NOTIFICATION_EMAIL.
 */
const context = z.object({
  organization_id: z.string(), organization_name: z.string(), recipients: z.array(z.string()), order_id: z.string().nullable(), order_number: z.string().nullable(),
  order_total_cents: z.number().nullable(), sandbox: z.boolean(), invoice_id: z.string().nullable(), invoice_number: z.string().nullable(), balance_cents: z.number().nullable(),
  void_reason: z.string().nullable(), payment_cents: z.number().nullable(),
});
type Context = z.infer<typeof context>;
type Category = 'fulfillment' | 'certificates' | 'commissions';
type Selector = { organizationId?: string; orderId?: string; invoiceId?: string; paymentId?: string; foId?: string };
type Send = { customer: (mail: t.MailContent) => Promise<unknown>; team: (mail: t.MailContent) => Promise<unknown>; url: (path: string) => string };

/** Members who switched this category off. If the lookup is unavailable nobody is filtered out. */
async function optedOut(organizationId: string, category: Category): Promise<Set<string>> {
  const r = await call('rpc_notify_optouts', { p_organization_id: organizationId, p_category: category }, z.object({ emails: z.array(z.string()) }));
  return new Set(r.ok ? r.data.emails : []);
}

/** `optional` names the preference that can silence the customer copy; billing, order, account and withdrawal mail is always sent. */
async function run(from: MailStream, s: Selector, build: (c: Context, send: Send) => Promise<unknown>, optional?: Category): Promise<void> {
  try {
    const r = await call('rpc_notify_context', {
      p_organization_id: s.organizationId ?? null, p_order_id: s.orderId ?? null, p_invoice_id: s.invoiceId ?? null, p_payment_id: s.paymentId ?? null, p_fo_id: s.foId ?? null,
    }, context);
    if (!r.ok) return;
    const c = r.data;
    const origin = siteOrigin();
    const off = optional ? await optedOut(c.organization_id, optional) : new Set<string>();
    await build(c, {
      customer: (mail) => Promise.all(c.recipients.filter((to) => !off.has(to)).slice(0, 20).map((to) => sendMail(to, mail, undefined, from))),
      team: (mail) => sendMail(teamRecipients(), mail),
      url: (path) => `${origin}${path}`,
    });
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

const money = (n: number | null) => (n === null ? '' : formatCents(n));
const stepTitle = (no: number) => stepDef(no)?.title ?? `Step ${no}`;
const client = (c: Context, path: string) => `${path}?org=${c.organization_id}`;

/** `customer: false` when the buyer already got the payment e-mail, so only the team hears about the order. */
export const notifyOrderPlaced = (orderId: string, { customer = true }: { customer?: boolean } = {}) => run('orders', { orderId }, async (c, send) => {
  const d = { company: c.organization_name, number: c.order_number ?? '', total: money(c.order_total_cents) };
  const order = await orderMail(c.organization_id, orderId);
  await Promise.all([customer ? send.customer(t.orderPlacedCustomer(d, send.url(client(c, `/client/orders/${orderId}`)), order)) : null,
    send.team(t.orderPlacedTeam({ ...d, contact: c.recipients.join(', ') }, send.url(`/hq-x7k4/orders/${orderId}`), order))]);
});

export const notifyOrderStatus = (orderId: string, status: string) => run('orders', { orderId }, async (c, send) => {
  if (status === 'placed') return;
  await send.customer(t.orderStatusCustomer({ number: c.order_number ?? '', status: status as t.OrderMailStatus }, send.url(client(c, `/client/orders/${orderId}`)), await orderMail(c.organization_id, orderId)));
});

const invoiceUrl = (c: Context, send: Send) => send.url(client(c, `/client/purchases/${c.invoice_id}`));

export const notifyPaymentReported = (invoiceId: string, amountCents: number) => run('billing', { invoiceId }, async (c, send) => {
  const d = { company: c.organization_name, number: c.invoice_number ?? '', amount: money(amountCents) };
  const order = await orderMail(c.organization_id, c.order_id);
  return Promise.all([send.team(t.paymentReportedTeam({ ...d, contact: c.recipients.join(', ') }, send.url('/hq-x7k4/invoices/payments'), order)), send.customer(t.paymentReportedCustomer(d, invoiceUrl(c, send), order))]);
});

/** Confirmed and externally recorded payments use the same saved wording; the balance left is always shown. */
async function paymentReceived(c: Context, send: Send, amount: string): Promise<unknown> {
  const number = c.invoice_number ?? '';
  const balance = money(c.balance_cents);
  const url = invoiceUrl(c, send);
  const order = await orderMail(c.organization_id, c.order_id);
  return send.customer(await withTemplate('payment_confirmed', { invoice_number: number, amount }, { label: 'View invoice', url },
    t.paymentReceivedCustomer({ number, amount, balance }, url, order), [['Invoice', number], ['Amount received', amount], ['Balance remaining', balance]], order));
}

/**
 * After a payment was confirmed or recorded: when it paid the invoice in full, the database has already moved the order from "placed" to "confirmed" (recorded as the system).
 * The buyer then gets the order confirmation, with the order details, after the payment e-mail. Nothing is sent if the order was confirmed some other way earlier.
 */
export const notifyOrderConfirmedByPayment = (s: { paymentId: string } | { invoiceId: string }) => run('orders', s, async (c, send) => {
  if (!c.order_id || c.balance_cents === null || c.balance_cents > 0) return;
  const staff = await adminOrderGet(c.order_id);
  if (!staff.ok) return;
  const last = [...staff.data.events].sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  if (staff.data.order.status !== 'confirmed' || last?.to_status !== 'confirmed' || last.actor_kind !== 'system') return;
  await send.customer(t.orderStatusCustomer({ number: c.order_number ?? '', status: 'confirmed' }, send.url(client(c, `/client/orders/${c.order_id}`)), await orderMail(c.organization_id, c.order_id)));
  // paid and confirmed: hand the order to ShipStation (never blocks or fails the payment)
  const o = staff.data;
  await sendOrderToShipStation({
    orderNumber: o.order.order_number, createdAt: o.order.created_at, shipTo: o.order.ship_to, totalCents: o.order.total_cents, shippingCents: o.order.total_cents - o.order.subtotal_cents,
    items: o.items.map((i) => ({ sku: i.sku, name: `${i.product_name} ${packLabel(i.spec)}`.trim(), quantity: i.quantity, unitCents: i.unit_price_cents })),
  }).catch(() => undefined);
});

export const notifyPaymentConfirmed = (paymentId: string) => run('billing', { paymentId }, (c, send) => paymentReceived(c, send, money(c.payment_cents)));

export const notifyPaymentRecorded = (invoiceId: string, amountCents: number) => run('billing', { invoiceId }, (c, send) => paymentReceived(c, send, money(amountCents)));

export const notifyPaymentRejected = (paymentId: string) => run('billing', { paymentId }, async (c, send) => {
  const number = c.invoice_number ?? '';
  const url = invoiceUrl(c, send);
  return send.customer(await withTemplate('payment_rejected', { invoice_number: number }, { label: 'View invoice', url }, t.paymentRejectedCustomer({ number, amount: money(c.payment_cents) }, url)));
});

export const notifyInvoiceVoided = (invoiceId: string) => run('billing', { invoiceId }, (c, send) =>
  send.customer(t.invoiceVoidedCustomer({ number: c.invoice_number ?? '', reason: c.void_reason ?? '' }, invoiceUrl(c, send))));

export const notifyStepSubmitted = (organizationId: string, stepNo: number) => run('fulfillment', { organizationId }, (c, send) =>
  send.team(t.stepSubmittedTeam({ company: c.organization_name, step: stepTitle(stepNo) }, send.url(`/hq-x7k4/fulfillment/${organizationId}`))));

export const notifyStepReviewed = (organizationId: string, stepNo: number, approved: boolean, reason?: string, instructions?: string) => run('fulfillment', { organizationId }, (c, send) =>
  send.customer(t.stepReviewedCustomer({ step: stepTitle(stepNo), approved, reason: approved ? undefined : reason, instructions }, send.url(client(c, '/client/fulfillment/setup')))), 'fulfillment');

export const notifyAgreementReady = (organizationId: string) => run('fulfillment', { organizationId }, (c, send) =>
  send.customer(t.agreementReadyCustomer({ company: c.organization_name }, send.url(client(c, '/client/fulfillment/setup')))));

export const notifyAgreementSigned = (organizationId: string, signer: string) => run('fulfillment', { organizationId }, (c, send) =>
  send.team(t.agreementSignedTeam({ company: c.organization_name, signer }, send.url(`/hq-x7k4/fulfillment/${organizationId}`))));

export const notifyGoLive = (organizationId: string) => run('fulfillment', { organizationId }, (c, send) =>
  send.customer(t.goLiveCustomer({ company: c.organization_name }, send.url(client(c, '/client')))));

const FO_MAILED: readonly string[] = ['queued', 'shipped', 'delivered', 'cancelled'];
export const notifyFulfillmentStatus = async (foId: string, status: string, d: { carrier?: string | undefined; tracking?: string | undefined; reason?: string | undefined }) => {
  if (!FO_MAILED.includes(status)) return;
  await run('fulfillment', { foId }, async (c, send) => {
    if (c.sandbox) return;
    const number = c.order_number ?? '';
    const url = send.url(client(c, `/client/fulfillment/orders/${foId}`));
    const builtIn = t.fulfillmentStatusCustomer({ number, status: status as t.FoMailStatus, ...d }, url);
    await send.customer(status === 'shipped'
      ? await withTemplate('order_shipped', { order_number: number, carrier: d.carrier ?? '', tracking_number: d.tracking ?? '' }, { label: 'View order', url }, builtIn)
      : builtIn);
  }, 'fulfillment');
};

export const notifyFulfillmentCancelledByCustomer = (foId: string) => run('fulfillment', { foId }, async (c, send) => {
  if (c.sandbox) return;
  await send.team(t.fulfillmentCancelledTeam({ company: c.organization_name, number: c.order_number ?? '' }, send.url(`/hq-x7k4/fulfillment/orders/${foId}`)));
});

export const notifyMemberAdded = (organizationId: string, email: string) => run('accounts', { organizationId }, (c, send) =>
  sendMail(email, t.memberAddedCustomer({ company: c.organization_name }, send.url('/login')), undefined, 'accounts'));

export const notifyInboundAnnounced = (organizationId: string, reference: string, units: number) => run('fulfillment', { organizationId }, (c, send) =>
  send.team(t.inboundAnnouncedTeam({ company: c.organization_name, reference, units: units.toLocaleString('en-US') }, send.url('/hq-x7k4/inventory'))));

export const notifyInboundCancelled = (organizationId: string) => run('fulfillment', { organizationId }, (c, send) =>
  send.team(t.inboundCancelledTeam({ company: c.organization_name }, send.url('/hq-x7k4/inventory'))));

export const notifyOrganizationStatus = (organizationId: string, active: boolean) => run('accounts', { organizationId }, (c, send) =>
  send.customer(t.organizationStatusCustomer({ company: c.organization_name, active }, send.url(client(c, '/client')))));

/** Not tied to a customer organization, so it does not go through run(). */
export async function notifyStaffAdded(email: string, role: string): Promise<void> {
  try {
    const origin = siteOrigin();
    await Promise.all([
      sendMail(email, t.staffAddedMember({ role }, `${origin}/hq-x7k4`), undefined, 'accounts'),
      sendMail(teamRecipients(), t.staffAddedTeam({ email, role }, `${origin}/hq-x7k4/staff`)),
    ]);
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

/** The warehouse screens know a customer by code; the id is looked up here so a failure only costs the e-mail. */
async function forOrgCode(code: string, build: (c: Context, send: Send) => Promise<unknown>, optional?: Category): Promise<void> {
  const orgs = await adminOrgsList();
  const org = orgs.ok ? orgs.data.organizations.find((o) => o.code === code) : undefined;
  if (org) await run('fulfillment', { organizationId: org.id }, build, optional);
}

export async function notifyInboundReceived(receiptId: string, units: number): Promise<void> {
  try {
    const r = await adminReceiptGet(receiptId);
    if (!r.ok) return;
    const { reference, organization_code } = r.data.receipt;
    await forOrgCode(organization_code, (c, send) => send.customer(t.inboundReceivedCustomer({ reference, units: units.toLocaleString('en-US') }, send.url(client(c, '/client/stock')))), 'fulfillment');
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

export async function notifyStockAdjusted(skuMappingId: string, lotId: string, locationId: string, delta: number): Promise<void> {
  try {
    const r = await adminStockList();
    const row = r.ok ? r.data.rows.find((x) => x.sku_mapping_id === skuMappingId && x.lot_id === lotId && x.location_id === locationId) : undefined;
    if (!row) return;
    await forOrgCode(row.organization_code, (c, send) => send.customer(t.stockAdjustedCustomer({ sku: row.external_sku, lot: row.lot_number, change: delta > 0 ? `+${delta}` : String(delta) }, send.url(client(c, '/client/stock')))));
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

export const notifyCertificatePublished = (organizationId: string, title: string) => run('accounts', { organizationId }, async (c, send) => {
  const url = send.url(client(c, '/client/certificates'));
  await send.customer(await withTemplate('certificate_available', { title }, { label: 'View certificates', url }, t.certificatePublishedCustomer({ title }, url)));
}, 'certificates');

export async function notifyCertificateWithdrawn(certificateId: string): Promise<void> {
  try {
    const r = await adminCertificatesList(null);
    const cert = r.ok ? r.data.certificates.find((x) => x.id === certificateId) : undefined;
    if (!cert) return;
    await run('accounts', { organizationId: cert.organization_id }, (c, send) =>
      send.customer(t.certificateWithdrawnCustomer({ title: cert.title, reason: cert.withdraw_reason ?? '' }, send.url(client(c, '/client/certificates')))));
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

/** Only live keys: test keys cannot move real goods. */
export const notifyApiKeyCreated = (organizationId: string, name: string, environment: 'test' | 'live') => (environment !== 'live' ? Promise.resolve() : run('accounts', { organizationId }, (c, send) => {
  const d = { company: c.organization_name, name, environment };
  return Promise.all([send.customer(t.apiKeyCreatedNotice(d, send.url(client(c, '/client/api-keys')))), send.team(t.apiKeyCreatedNotice(d, send.url('/hq-x7k4/integrations')))]);
}));

export async function notifyApiKeyRevoked(keyId: string): Promise<void> {
  try {
    const r = await adminApiKeysList();
    const key = r.ok ? r.data.keys.find((k) => k.id === keyId) : undefined;
    if (!key) return;
    await run('accounts', { organizationId: key.organization_id }, (c, send) => send.customer(t.apiKeyRevokedCustomer({ name: key.name, prefix: key.prefix }, send.url(client(c, '/client/api-keys')))));
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

export async function notifyWebhookSwitched(endpointId: string, active: boolean): Promise<void> {
  try {
    const r = await adminIntegrationsList();
    const e = r.ok ? r.data.endpoints.find((x) => x.id === endpointId) : undefined;
    if (!e) return;
    await run('accounts', { organizationId: e.organization_id }, (c, send) => send.customer(t.webhookSwitchedCustomer({ url: e.url, active }, send.url(client(c, '/client/api-keys')))));
  } catch (err) {
    console.error(`[mail] notification failed: ${String((err as Error)?.message ?? err).slice(0, 300)}`);
  }
}

export const notifyCommissionPayout = (organizationId: string, amountCents: number) => run('billing', { organizationId }, async (c, send) => {
  const amount = money(amountCents);
  const url = send.url(client(c, '/client/commissions'));
  await send.customer(await withTemplate('commission_payout', { amount }, { label: 'View statement', url }, t.commissionPayoutCustomer({ amount }, url)));
}, 'commissions');

export const notifyCatalogUpdated = (organizationId: string) => run('orders', { organizationId }, (c, send) =>
  send.customer(t.catalogUpdatedCustomer({ company: c.organization_name }, send.url(client(c, '/client/shop')))));

export async function memberEmail(organizationId: string, userId: string): Promise<string | null> {
  try {
    const r = await adminCustomersList(null);
    return (r.ok ? r.data.customers.find((c) => c.user_id === userId && c.organization_id === organizationId)?.email : null) ?? null;
  } catch {
    return null;
  }
}

export const notifyMemberChanged = (organizationId: string, email: string, change: 'owner' | 'member' | 'removed') => run('accounts', { organizationId }, (c, send) =>
  sendMail(email, t.memberChangedCustomer({ company: c.organization_name, change }, send.url('/login')), undefined, 'accounts'));

export async function notifyReferralEnrolled(organizationId: string): Promise<void> {
  try {
    const r = await adminCommissionOverview();
    const code = r.ok ? r.data.codes.find((c) => c.organization_id === organizationId) : undefined;
    const plan = r.ok && code ? r.data.plans.find((p) => p.code === code.plan_code) : undefined;
    if (!code || !plan) return;
    await run('billing', { organizationId }, (c, send) => send.customer(t.referralEnrolledCustomer(
      { company: c.organization_name, code: code.code, rate: formatRate(plan.rate_bps), hold: plan.hold_days }, send.url(client(c, '/client/commissions')))));
  } catch (e) {
    console.error(`[mail] notification failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}
