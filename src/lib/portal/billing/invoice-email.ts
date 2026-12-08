import 'server-only';
import { sendMail } from '@/lib/mail/send';
import { invoiceNotice } from '@/lib/mail/templates';
import { withTemplate } from '@/lib/portal/mail-template';
import { siteOrigin } from '@/lib/portal/site-origin';
import { formatCents } from './invoices';
import { invoiceEmailLog, invoiceEmailTargets, type InvoiceEmailTarget, type InvoiceSelector } from './server';

export const REMINDER_WAIT_MS = 24 * 60 * 60 * 1000;

async function send(t: InvoiceEmailTarget, kind: 'issued' | 'reminder'): Promise<string> {
  if (t.status !== 'open' && t.status !== 'partially_paid') return 'invoice_not_payable';
  const to = t.recipients.slice(0, 20);
  if (to.length === 0) return 'no_recipient';
  const due = t.due_at.slice(0, 10);
  const url = `${siteOrigin()}/client/purchases/${t.invoice_id}?org=${t.organization_id}`;
  const builtIn = invoiceNotice(
    { kind, company: t.organization_name, number: t.invoice_number, total: formatCents(t.total_cents), balance: formatCents(t.total_cents - t.paid_cents), due, overdue: due < new Date().toISOString().slice(0, 10) },
    url,
  );
  // reminders keep the built-in wording; there is no editable template for them
  const mail = kind === 'issued'
    ? await withTemplate('invoice_issued', { invoice_number: t.invoice_number, total: formatCents(t.total_cents), due_date: due }, { label: 'View invoice', url }, builtIn)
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
    for (const t of r.data.invoices) if (!t.issued_sent_at) await send(t, 'issued');
  } catch (e) {
    console.error(`[mail] invoice e-mail failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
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
