import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, PlusCircle } from 'lucide-react';
import { randomUUID } from 'node:crypto';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminInvoicesList, adminPaymentsList, billingMessageFor } from '@/lib/portal/billing/server';
import { formatCents, isPaymentStatus, PAYMENT_METHOD_LABELS, PAYMENT_METHODS, PAYMENT_STATUSES } from '@/lib/portal/billing/invoices';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { Reveal } from '@/components/portal/admin/motion';
import { DateField } from '@/components/portal/admin/date-range';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { recordPaymentAction } from '../../billing-actions';
import { ReconciliationBoard } from '@/components/portal/admin/reconciliation-board';
import { Select } from '@/components/portal/ui/select';

export const metadata: Metadata = { title: 'Payment reconciliation' };

/** Queue of customer-reported payments. Confirm only after the money is seen in the bank; the customer's claim alone never marks anything paid. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/invoices/payments', 'payments.reconcile');
  const raw = one(searchParams.status);
  // one request per status: a single "all" list returns the oldest rows first and could push waiting payments off the end
  const results = await Promise.all(PAYMENT_STATUSES.map((s) => adminPaymentsList(s)));
  const rows = results.flatMap((r) => (r.ok ? r.data.payments : []));
  const failed = results.find((r) => !r.ok);
  const ctx = await getStaffAccessContext();
  const canConfirm = evaluateCapability(ctx, 'payments.confirm').allowed;
  const invoices = canConfirm ? await adminInvoicesList(null) : null;
  const unpaid = invoices?.ok ? invoices.data.invoices.filter((i) => i.status === 'open' || i.status === 'partially_paid') : [];
  const today = new Date().toISOString().slice(0, 10);
  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
  const lab = 'mb-1 block text-xs font-semibold text-slate-600';
  const primary = 'rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
  // a new key after every recorded payment closes the dialog and gives the next entry its own identity
  const formKey = randomUUID();
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/invoices/payments" />
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/invoices" className="hover:text-slate-900">Invoices & Payments</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">Payment reconciliation</span></nav>
        <h1 className="mt-3 font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Payment reconciliation</h1>
        <p className="text-[15px] text-slate-500">Match reported payments against bank and Zelle statements.</p>
          </div>
          {canConfirm && unpaid.length > 0 && (
            <DialogButton key={unpaid.reduce((n, i) => n + i.paid_cents, unpaid.length)} label="Record external payment" icon={<PlusCircle aria-hidden="true" className="h-4 w-4" />} title="Record external payment" description="For money you received that the customer did not report. It is saved as confirmed and cannot be edited or deleted." className={primary}>
              <form action={recordPaymentAction} className="space-y-3">
                <input type="hidden" name="from" value="queue" /><input type="hidden" name="idempotencyKey" value={formKey} />
                <label className="block"><span className={lab}>Invoice</span><Select name="invoiceId" required defaultValue="" className={input}><option value="" disabled>Choose an unpaid invoice</option>{unpaid.map((i) => <option key={i.invoice_id} value={i.invoice_id}>{i.invoice_number} · {i.organization_name} · {formatCents(i.total_cents - i.paid_cents)} owed{i.pending_payments > 0 ? ' · has a payment to review' : ''}</option>)}</Select></label>
                <div className="grid grid-cols-2 gap-2">
                  <label><span className={lab}>Amount received (USD)</span><input name="amount" required inputMode="decimal" className={input} /></label>
                  <div><span className={lab}>Date received</span><DateField name="receivedOn" label="Date received" defaultValue={today} max={today} /></div>
                </div>
                <label className="block"><span className={lab}>Method</span><Select name="method" required defaultValue="" className={input}><option value="" disabled>Choose a method</option>{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</option>)}</Select></label>
                <label className="block"><span className={lab}>Bank reference (optional)</span><input name="bankReference" maxLength={120} className={input} /></label>
                <label className="block"><span className={lab}>Note (required)</span><input name="note" required maxLength={300} className={input} /></label>
                <label className="flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" name="confirmed" value="yes" required className="mt-0.5" />I checked that this money was received and was not already reported. I understand this entry is permanent.</label>
                <button type="submit" className={`w-full ${primary}`}>Save payment</button>
              </form>
            </DialogButton>
          )}
        </div>
      </Reveal>
      {failed && !failed.ok && <p role="alert" className="text-sm text-rose-600">{billingMessageFor(failed.code)}</p>}
      <ReconciliationBoard
        rows={rows}
        initial={isPaymentStatus(raw) ? raw : raw === 'all' ? 'all' : 'reported'}
        canConfirm={canConfirm}
        today={today}
        capped={results.some((r) => r.ok && r.data.payments.length >= 200)}
      />
    </div>
  );
}
