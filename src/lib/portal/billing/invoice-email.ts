import 'server-only';
import { sendMail } from '@/lib/mail/send';
import { invoiceNotice, zellePaymentCustomer } from '@/lib/mail/templates';
import { orderIdOf, orderMail } from './order-mail';
import { ZELLE_NUMBER } from './zelle';
import { withTemplate } from '@/lib/portal/mail-template';
import { siteOrigin } from '@/lib/portal/site-origin';
import { formatCents } from './invoices';
import { invoiceEmailLog, invoiceEmailTargets, type InvoiceEmailTarget, type InvoiceSelector } from './server';

export const REMINDER_WAIT_MS = 24 * 60 * 60 * 1000;

async function send(t: InvoiceEmailTarget, kind: 'issued' | 'reminder', orderId?: string): Promise<string> {
  if (t.status !== 'open' && t.status !== 'partially_paid') return 'invoice_not_payable';
  const to = t.recipients.slice(0, 20);
  if (to.length === 0) return 'no_recipient';
  const due = t.due_at.slice(0, 10);
  const url = `${siteOrigin()}/client/purchases/${t.invoice_id}?org=${t.organization_id}`;
  const total = formatCents(t.total_cents);
  const balance = formatCents(t.total_cents - t.paid_cents);
  // the order behind this invoice, when there is one (setup and funding invoices have none)
  const order = await orderMail(t.organization_id, orderId ?? (await orderIdOf(t.invoice_id)), t);
  const builtIn = invoiceNotice({ kind, company: t.organization_name, number: t.invoice_number, total, balance, due, overdue: due < new Date().toISOString().slice(0, 10), zelle: ZELLE_NUMBER }, url, order);
  // reminders keep the built-in wording; there is no editable template for them
  const mail = kind === 'issued'
    ? await withTemplate('invoice_issued', { invoice_number: t.invoice_number, total, due_date: due }, { label: 'View invoice', url }, builtIn, [['Invoice', t.invoice_number], ['Invoice total', total], ['Balance due', balance], ['Due date', due], ['Pay by Zelle to', ZELLE_NUMBER], ['Zelle memo', order?.number ?? t.invoice_number]], order)
    : builtIn;
  // one message per person, so recipients do not see each other's addresses
  const sent = (await Promise.all(to.map((x) => sendMail(x, mail, undefined, 'billing')))).filter(Boolean).length;
  if (sent === 0) return 'email_not_sent';
  await invoiceEmailLog(t.invoice_id, kind, sent);
  return 'sent';
}

/** After invoices are created. Best effort: it never throws, so an e-mail problem cannot undo or hide an order. Invoices already e-mailed are skipped. */
export async function emailNewInvoices(selector: InvoiceSelector): Promise<void> {
  try {
    const r = await invoiceEmailTargets(selector);
    if (!r.ok) return;
    for (const t of r.data.invoices) if (!t.issued_sent_at) await send(t, 'issued', 'orderId' in selector ? selector.orderId : undefined);
  } catch (e) {
    console.error(`[mail] invoice e-mail failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
  }
}

/**
 * The one e-mail a buyer gets at checkout: the Zelle payment instruction with the order in it. It is logged as the invoice e-mail, so no second one follows.
 * False when it could not be sent; the caller then falls back to the ordinary order and invoice e-mails.
 */
export async function emailZellePayment(organizationId: string, orderId: string): Promise<boolean> {
  try {
    const targets = await invoiceEmailTargets({ orderId });
    if (!targets.ok) return false;
    const t = targets.data.invoices[0];
    if (!t || t.issued_sent_at || (t.status !== 'open' && t.status !== 'partially_paid')) return false;
    const details = await orderMail(organizationId, orderId, t);
    if (!details) return false;
    const mail = zellePaymentCustomer(
      { order: details.number, amount: formatCents(t.total_cents - t.paid_cents), zelle: ZELLE_NUMBER, details },
      `${siteOrigin()}/client/orders/${orderId}?org=${organizationId}`,
    );
    const sent = (await Promise.all(t.recipients.slice(0, 20).map((to) => sendMail(to, mail, undefined, 'billing')))).filter(Boolean).length;
    if (sent === 0) return false;
    await invoiceEmailLog(t.invoice_id, 'issued', sent);
    return true;
  } catch (e) {
    console.error(`[mail] payment e-mail failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
    return false;
  }
}

/** The staff "Send reminder" button: at most one per invoice per day. Returns 'sent' or a message code. */
export async function emailInvoiceReminder(invoiceId: string): Promise<string> {
  try {
    const r = await invoiceEmailTargets({ invoiceId });
    if (!r.ok) return r.code;
    const t = r.data.invoices[0];
    if (!t) return 'invoice_not_found';
    if (t.reminder_sent_at && Date.now() - Date.parse(t.reminder_sent_at) < REMINDER_WAIT_MS) return 'reminder_too_soon';
    return await send(t, 'reminder');
  } catch {
    return 'unavailable';
  }
}
