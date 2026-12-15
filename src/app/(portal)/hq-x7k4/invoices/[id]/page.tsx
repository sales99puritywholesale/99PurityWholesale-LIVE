import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { randomUUID } from 'node:crypto';
import { ArrowUpRight, Ban, Boxes, Building2, Calendar, ChevronRight, CreditCard, FileText, History, Package, PlusCircle, Send, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminInvoiceGet, invoiceEmailTargets } from '@/lib/portal/billing/server';
import { balanceCents, formatCents, INVOICE_STATUS_LABELS, isInvoiceStatus, PAYMENT_METHODS } from '@/lib/portal/billing/invoices';
import { paymentInstructions } from '@/lib/portal/admin-ops/server';
import { METHOD_MARKS, MethodPill } from '@/components/portal/method-pill';
import { InvoiceDocument } from '@/components/portal/invoice-document';
import { adminCatalogList, adminOrderGet } from '@/lib/portal/commerce/server';
import { uuid } from '@/lib/portal/commerce/schemas';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { PaymentStatusPill, dateOnly, methodLabel } from '@/components/portal/billing-ui';
import { DateField } from '@/components/portal/admin/date-range';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { InvoiceActions } from '@/components/portal/admin/invoice-actions';
import { Reveal } from '@/components/portal/admin/motion';
import { OrgDetailTabs, type OrgTab } from '@/components/portal/admin/org-detail-tabs';
import { confirmPaymentAction, recordPaymentAction, rejectPaymentAction, sendInvoiceReminderAction, voidInvoiceAction } from '../../billing-actions';
import { Select } from '@/components/portal/ui/select';
import { lineProduct, productImage } from '@/lib/portal/product-image';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { packLabel } from '@/lib/portal/pack-label';

export const metadata: Metadata = { title: 'Invoice' };

const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const PRIMARY = 'rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const QUIET = 'rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:text-rose-600';
const CLS: Record<string, string> = { open: 'bg-amber-100 text-amber-700', partially_paid: 'bg-sky-100 text-sky-700', paid: 'bg-emerald-100 text-emerald-700', void: 'bg-slate-100 text-slate-600' };

const Info = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{icon}</span><div className="min-w-0"><p className="text-xs text-slate-500">{label}</p>{children}</div></div>
);
const Row = ({ k, v, strong }: { k: string; v: ReactNode; strong?: boolean }) => (
  <div className="flex justify-between gap-3 py-2.5"><dt className="text-slate-500">{k}</dt><dd className={`text-right tabular-nums text-slate-900 ${strong ? 'font-bold' : 'font-medium'}`}>{v}</dd></div>
);

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  const path = `/hq-x7k4/invoices/${params.id}`;
  await requireStaffCapability(path, 'org.billing.read');
  if (!uuid.safeParse(params.id).success) notFound();
  const res = await adminInvoiceGet(params.id);
  if (!res.ok) notFound();
  const { invoice, lines, payments } = res.data;
  const ctx = await getStaffAccessContext();
  const canConfirm = evaluateCapability(ctx, 'payments.confirm').allowed;
  const canReconcile = evaluateCapability(ctx, 'payments.reconcile').allowed;
  const canVoid = evaluateCapability(ctx, 'financial.write').allowed;
  const balance = isInvoiceStatus(invoice.status) ? balanceCents(invoice.status, invoice.total_cents, invoice.paid_cents) : 0;
  const payable = invoice.status === 'open' || invoice.status === 'partially_paid';
  const today = new Date().toISOString().slice(0, 10);
  // before the e-mail SQL is applied this simply shows no history
  const [mail, instr] = await Promise.all([invoiceEmailTargets({ invoiceId: invoice.invoice_id }), paymentInstructions()]);
  const sent = mail.ok ? mail.data.invoices[0] : undefined;
  const stLabel = isInvoiceStatus(invoice.status) ? INVOICE_STATUS_LABELS[invoice.status] : invoice.status;
  const about = invoice.order_number ? `Invoice for order ${invoice.order_number}` : invoice.kind === 'setup' ? 'Setup fee invoice' : 'Funding invoice';
  const reported = payments.filter((p) => p.status === 'reported');
  // SKU and price breakdown come from the order, matched to the invoice line by quantity, price and product text. No match, no breakdown.
  const order = invoice.order_id ? await adminOrderGet(invoice.order_id) : null;
  const catalog = await adminCatalogList();
  const products = catalog.ok ? catalog.data.products : [];
  const match = (l: (typeof lines)[number]) => (order && order.ok ? order.data.items.find((i) => i.quantity === l.quantity && i.unit_price_cents === l.unit_price_cents && l.description.includes(i.product_name) && l.description.includes(i.spec)) : undefined);

  const paymentItem = (p: (typeof payments)[number]) => (
    <li key={p.payment_id} className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900"><MethodPill method={p.method} /> <span className="text-xs font-normal text-slate-500">{p.entered_by_staff ? 'entered by staff' : 'reported'} {dateOnly(p.created_at)}{p.reference ? `, ref ${p.reference}` : ''}</span></span>
        <span className="inline-flex items-center gap-2"><span className="font-semibold tabular-nums text-slate-900">{formatCents(p.claimed_cents)}</span><PaymentStatusPill status={p.status} /></span>
      </div>
      {p.status !== 'reported' && (
        <p className="mt-1 text-xs text-slate-500">
          {p.status === 'confirmed' && p.confirmed_cents !== null ? `Confirmed ${formatCents(p.confirmed_cents)}${p.received_on ? `, received ${p.received_on}` : ''}${p.bank_reference ? `, bank ref ${p.bank_reference}` : ''}. ` : ''}
          {p.review_note ? `Note: ${p.review_note}` : ''}
        </p>
      )}
      {p.status === 'reported' && payable && (
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {canConfirm ? (
            <form action={confirmPaymentAction} className="space-y-2.5 rounded-xl bg-emerald-50/60 p-3.5">
              <input type="hidden" name="paymentId" value={p.payment_id} /><input type="hidden" name="invoiceId" value={invoice.invoice_id} /><input type="hidden" name="from" value="invoice" />
              <div className="grid grid-cols-2 gap-2">
                <label><span className={lab}>Amount received (USD)</span><input name="amount" required inputMode="decimal" defaultValue={(Math.min(p.claimed_cents, balance) / 100).toFixed(2)} className={input} /></label>
                <div><span className={lab}>Date received</span><DateField name="receivedOn" label="Date received" defaultValue={today} max={today} /></div>
              </div>
              <label className="block"><span className={lab}>Bank reference (optional)</span><input name="bankReference" maxLength={120} className={input} /></label>
              <button type="submit" className={PRIMARY}>Confirm</button>
            </form>
          ) : null}
          {canReconcile && (
            <form action={rejectPaymentAction} className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
              <input type="hidden" name="paymentId" value={p.payment_id} /><input type="hidden" name="invoiceId" value={invoice.invoice_id} /><input type="hidden" name="from" value="invoice" />
              <label className="block"><span className={lab}>Outcome</span><Select name="outcome" className={input} defaultValue="rejected"><option value="rejected">Rejected</option><option value="duplicate">Duplicate</option></Select></label>
              <label className="block"><span className={lab}>Reason (required)</span><input name="note" required maxLength={300} className={input} /></label>
              <button type="submit" className={QUIET}>Reject</button>
            </form>
          )}
        </div>
      )}
    </li>
  );

  const activity: { at: string; title: string; detail: string }[] = [
    { at: invoice.issued_at, title: 'Invoice created', detail: `Invoice ${invoice.invoice_number} was created.` },
    ...(invoice.order_number ? [{ at: invoice.issued_at, title: 'Linked to order', detail: `Linked to order ${invoice.order_number}.` }] : []),
    ...payments.map((p) => ({ at: p.created_at, title: p.entered_by_staff ? 'Payment recorded by staff' : 'Payment reported', detail: `${methodLabel(p.method)}, ${formatCents(p.claimed_cents)}.` })),
    ...payments.filter((p) => p.reviewed_at && !p.entered_by_staff).map((p) => ({ at: p.reviewed_at!, title: p.status === 'confirmed' ? 'Payment confirmed' : p.status === 'duplicate' ? 'Payment marked duplicate' : 'Payment rejected', detail: p.status === 'confirmed' && p.confirmed_cents !== null ? `${formatCents(p.confirmed_cents)} confirmed.` : p.review_note ?? '' })),
    ...(invoice.voided_at ? [{ at: invoice.voided_at, title: 'Invoice voided', detail: invoice.void_reason ?? '' }] : []),
  ].sort((a, b) => b.at.localeCompare(a.at));

  const activityCard = (
    <section className={card}>
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">Activity</h2>
      <ol className="mt-4 space-y-4 border-l-2 border-slate-100 pl-5">
        {activity.map((a, i) => (
          <li key={`${a.at}-${a.title}-${i}`} className="relative flex flex-wrap justify-between gap-2">
            <span aria-hidden="true" className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ring-2 ${i === 0 ? 'bg-cyan-500 ring-cyan-100' : 'bg-slate-300 ring-slate-100'}`} />
            <div><p className="text-sm font-semibold text-slate-900">{a.title}</p>{a.detail && <p className="text-sm text-slate-500">{a.detail}</p>}</div>
            <span className="text-xs text-slate-500">{a.at.slice(0, 16).replace('T', ' ')} UTC</span>
          </li>
        ))}
      </ol>
    </section>
  );

  const paymentsCard = (
    <section className={card}>
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">Payments</h2>
      {payments.length === 0 ? <p className="mt-3 text-sm text-slate-500">No payments yet. Customers report a payment from their portal for you to confirm, or you can record one you received.</p> : <ul className="divide-y divide-slate-100">{payments.map(paymentItem)}</ul>}
    </section>
  );

  const details = (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        <section className={`${card} grid gap-5 sm:grid-cols-2 xl:grid-cols-4`}>
          <Info icon={<Building2 aria-hidden="true" className="h-5 w-5" />} label="Organization"><p className="font-semibold text-slate-900">{invoice.organization_name} ({invoice.organization_code})</p><Link href={`/hq-x7k4/organizations/${invoice.organization_id}`} className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline">View organization<ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></Info>
          <Info icon={<Package aria-hidden="true" className="h-5 w-5" />} label="Order"><p className="font-semibold text-slate-900">{invoice.order_number ?? (invoice.kind === 'setup' ? 'Setup fee' : 'Funding')}</p>{invoice.order_id && <Link href={`/hq-x7k4/orders/${invoice.order_id}`} className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline">View order<ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>}</Info>
          <Info icon={<Calendar aria-hidden="true" className="h-5 w-5" />} label="Invoice date"><p className="font-semibold text-slate-900">{dateOnly(invoice.issued_at)}</p></Info>
          <Info icon={<Calendar aria-hidden="true" className="h-5 w-5" />} label="Due date"><p className="font-semibold text-slate-900">{dateOnly(invoice.due_at)}</p></Info>
        </section>

        {reported.length > 0 && payable && (
          <section className={`${card} !border-amber-200 !bg-amber-50/40`}>
            <h2 className="font-portal-heading text-lg font-bold text-slate-900">Payment awaiting review ({reported.length})</h2>
            <ul className="divide-y divide-slate-100">{reported.map(paymentItem)}</ul>
          </section>
        )}

        <section className={card}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Line items <span className="font-normal text-slate-500">({lines.length})</span></h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <caption className="sr-only">Line items</caption>
              <thead><tr className="bg-slate-50 text-slate-500"><th scope="col" className="rounded-l-lg px-3 py-2 font-semibold">Product</th><th scope="col" className="px-3 py-2 font-semibold">SKU</th><th scope="col" className="px-3 py-2 text-right font-semibold">Quantity</th><th scope="col" className="px-3 py-2 text-right font-semibold">Unit price</th><th scope="col" className="rounded-r-lg px-3 py-2 text-right font-semibold">Total</th></tr></thead>
              <tbody>
                {lines.map((l, idx) => {
                  const m = match(l);
                  const product = lineProduct(l.description, products);
                  return (
                    <tr key={idx} className="border-b border-slate-100 align-middle last:border-0">
                      <td className="px-3 py-3"><span className="flex gap-3">{product ? <ProductThumb name={product.name} image={productImage(product.slug)} className="h-14 w-14" /> : <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Boxes className="h-4 w-4" /></span>}<span><span className="block font-semibold text-slate-900">{packLabel(l.description)}</span>{m && <span className="block text-xs text-slate-500">Base {formatCents(m.base_price_cents)} · Floor {formatCents(m.floor_cents)}</span>}</span></span></td>
                      <td className="px-3 py-3 text-slate-600">{m?.sku ?? '—'}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-900">{l.quantity.toLocaleString('en-US')}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-900">{formatCents(l.unit_price_cents)}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">{formatCents(l.line_total_cents)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-3 ml-auto flex max-w-xs items-baseline justify-between border-t border-slate-100 pt-3"><span className="font-semibold text-slate-900">Total ({invoice.currency})</span><span className="font-portal-heading text-2xl font-extrabold tabular-nums text-slate-900">{formatCents(invoice.total_cents)}</span></div>
          {invoice.status === 'void' && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">Void{invoice.void_reason ? `: ${invoice.void_reason}` : ''}{invoice.voided_at ? ` (${dateOnly(invoice.voided_at)})` : ''}.</p>}
        </section>
        {activityCard}
      </div>

      <div className="space-y-5">
        <section className={card}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Amount due</h2>
          <p className="mt-1 font-portal-heading text-[32px] font-extrabold tabular-nums tracking-tight text-slate-900">{formatCents(balance)}</p>
          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${CLS[invoice.status] ?? 'bg-slate-100 text-slate-600'}`}>{stLabel}</span>
          <dl className="mt-3 divide-y divide-slate-100 text-sm"><Row k="Invoice total" v={formatCents(invoice.total_cents)} /><Row k="Paid (confirmed)" v={formatCents(invoice.paid_cents)} /><Row k="Balance" v={formatCents(balance)} strong /></dl>
          {payable && canConfirm && (
            <DialogButton key={invoice.paid_cents} label="Record payment" icon={<PlusCircle aria-hidden="true" className="h-4 w-4" />} title="Record payment" description="For money you have received. It is saved as confirmed and cannot be edited or deleted." className={`mt-3 w-full justify-center ${PRIMARY} inline-flex items-center gap-2`}>
              <form action={recordPaymentAction} className="space-y-3">
                <input type="hidden" name="invoiceId" value={invoice.invoice_id} /><input type="hidden" name="from" value="invoice" /><input type="hidden" name="idempotencyKey" value={randomUUID()} />
                {reported.length > 0 && <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">The customer has a payment awaiting review. If this is the same money, close this window and confirm theirs, or it will be counted twice.</p>}
                <div className="grid grid-cols-2 gap-2">
                  <label><span className={lab}>Amount received (USD)</span><input name="amount" required inputMode="decimal" defaultValue={(balance / 100).toFixed(2)} className={input} /></label>
                  <div><span className={lab}>Date received</span><DateField name="receivedOn" label="Date received" defaultValue={today} max={today} /></div>
                </div>
                <label className="block"><span className={lab}>Method</span><Select name="method" required defaultValue="" icons={METHOD_MARKS} className={input}><option value="" disabled>Choose a method</option>{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{methodLabel(m)}</option>)}</Select></label>
                <label className="block"><span className={lab}>Bank reference (optional)</span><input name="bankReference" maxLength={120} className={input} /></label>
                <label className="block"><span className={lab}>Note (required)</span><input name="note" required maxLength={300} className={input} /></label>
                <label className="flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" name="confirmed" value="yes" required className="mt-0.5" />I checked that this money was received. I understand this entry is permanent.</label>
                <button type="submit" className={`w-full ${PRIMARY}`}>Save payment</button>
              </form>
            </DialogButton>
          )}
          {payable && canReconcile && (
            <form action={sendInvoiceReminderAction} className="mt-3">
              <input type="hidden" name="invoiceId" value={invoice.invoice_id} /><input type="hidden" name="from" value="invoice" />
              <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300"><Send aria-hidden="true" className="h-4 w-4" />Send reminder</button>
              {sent && <p className="mt-1.5 text-center text-xs text-slate-500">{sent.reminder_sent_at ? `Last reminder ${dateOnly(sent.reminder_sent_at)}` : sent.issued_sent_at ? `Emailed ${dateOnly(sent.issued_sent_at)}` : 'Not emailed yet'}</p>}
            </form>
          )}
          {invoice.status === 'open' && canVoid && (
            <DialogButton label="Void invoice" icon={<Ban aria-hidden="true" className="h-4 w-4" />} title="Void invoice" description="Voiding rejects any payment still awaiting review. The number is never reused." className={`mt-3 w-full justify-center ${QUIET}`}>
              <form action={voidInvoiceAction} className="space-y-3">
                <input type="hidden" name="invoiceId" value={invoice.invoice_id} /><input type="hidden" name="from" value="invoice" />
                <label className="block"><span className={lab}>Reason (required)</span><input name="reason" required maxLength={300} className={input} /></label>
                <button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Void invoice</button>
              </form>
            </DialogButton>
          )}
        </section>
        <section className={card}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Billing & payment</h2>
          <dl className="mt-2 divide-y divide-slate-100 text-sm">
            <Row k="Payment terms" v={<span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-violet-700">{invoice.terms}</span>} />
            <Row k="Payment method" v={payments[0] ? <MethodPill method={payments[0].method} /> : '—'} />
            <Row k="Currency" v={invoice.currency} />
          </dl>
        </section>
      </div>
    </div>
  );

  const ic = 'h-4 w-4';
  const tabs: OrgTab[] = [
    { id: 'details', label: 'Invoice details', icon: <FileText aria-hidden="true" className={ic} /> },
    { id: 'payments', label: `Payments (${payments.length})`, icon: <CreditCard aria-hidden="true" className={ic} /> },
    { id: 'activity', label: 'Activity', icon: <History aria-hidden="true" className={ic} /> },
  ];

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext={path} />
      <InvoiceDocument invoice={invoice} company={invoice.organization_name} lines={lines} howToPay={instr.ok ? instr.data.payment_instructions.trim() : ''} footer={instr.ok ? instr.data.invoice_footer.trim() : ''} />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/invoices" className="hover:text-slate-900">Invoices & Payments</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{invoice.invoice_number}</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="font-portal-heading text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">{invoice.invoice_number}</h1><span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-semibold ${CLS[invoice.status] ?? 'bg-slate-100 text-slate-600'}`}><Wallet aria-hidden="true" className="h-4 w-4" />{stLabel}</span></div>
            <p className="text-sm text-slate-500">{about} · Created {dateOnly(invoice.issued_at)}</p>
          </div>
          <div className="flex items-center gap-3"><InvoiceActions invoiceNumber={invoice.invoice_number} organizationId={invoice.organization_id} orderId={invoice.order_id} /></div>
        </div>
      </Reveal>
      <Reveal delay={0.08}><OrgDetailTabs tabs={tabs} panels={{ details, payments: paymentsCard, activity: activityCard }} initial="details" /></Reveal>
    </div>
  );
}
