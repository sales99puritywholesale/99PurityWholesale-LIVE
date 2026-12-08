import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Boxes, Building2, Calendar, ChevronRight, Package, Send, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireUser } from '@/lib/portal/auth';
import { catalogList, getMyOrganizations } from '@/lib/portal/commerce/server';
import { invoiceGet } from '@/lib/portal/billing/server';
import { paymentInstructions } from '@/lib/portal/admin-ops/server';
import { balanceCents, formatCents, INVOICE_STATUS_LABELS, isInvoiceStatus, PAYMENT_METHODS } from '@/lib/portal/billing/invoices';
import { uuid } from '@/lib/portal/commerce/schemas';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { PaymentStatusPill, dateOnly, methodLabel } from '@/components/portal/billing-ui';
import { METHOD_MARKS, MethodPill } from '@/components/portal/method-pill';
import { InvoiceDocument } from '@/components/portal/invoice-document';
import { PrintButton } from '@/components/portal/print-button';
import { DateField } from '@/components/portal/admin/date-range';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { Reveal } from '@/components/portal/admin/motion';
import { Select } from '@/components/portal/ui/select';
import { lineProduct, productImage } from '@/lib/portal/product-image';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { reportPaymentAction } from '../actions';

export const metadata: Metadata = { title: 'Invoice' };

const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const h2 = 'font-portal-heading text-lg font-bold text-slate-900';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const PRIMARY = 'justify-center rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const CLS: Record<string, string> = { open: 'bg-amber-100 text-amber-700', partially_paid: 'bg-sky-100 text-sky-700', paid: 'bg-emerald-100 text-emerald-700', void: 'bg-slate-100 text-slate-600' };

const Info = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{icon}</span><div className="min-w-0"><p className="text-xs text-slate-500">{label}</p>{children}</div></div>
);
const Row = ({ k, v, strong }: { k: string; v: ReactNode; strong?: boolean }) => (
  <div className="flex justify-between gap-3 py-2.5"><dt className="text-slate-500">{k}</dt><dd className={`text-right tabular-nums text-slate-900 ${strong ? 'font-bold' : 'font-medium'}`}>{v}</dd></div>
);

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  await requireUser(`/client/purchases/${params.id}`);
  if (!uuid.safeParse(params.id).success) notFound();
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) notFound();
  const [res, instr, catalog] = await Promise.all([invoiceGet(org.id, params.id), paymentInstructions(), catalogList(org.id)]);
  const products = catalog.ok ? catalog.data.items : [];
  if (!res.ok) notFound();
  const howToPay = instr.ok ? instr.data.payment_instructions.trim() : '';
  const footer = instr.ok ? instr.data.invoice_footer.trim() : '';
  const { invoice, lines, payments, can_report_payment } = res.data;
  const balance = isInvoiceStatus(invoice.status) ? balanceCents(invoice.status, invoice.total_cents, invoice.paid_cents) : 0;
  const payable = invoice.status === 'open' || invoice.status === 'partially_paid';
  // one key per rendered form: submitting the same form twice returns the SAME report instead of a second claim
  const idempotencyKey = crypto.randomUUID();
  const stLabel = isInvoiceStatus(invoice.status) ? INVOICE_STATUS_LABELS[invoice.status] : invoice.status;
  const stCls = CLS[invoice.status] ?? 'bg-slate-100 text-slate-600';
  const about = invoice.order_number ? `Invoice for order ${invoice.order_number}` : invoice.kind === 'setup' ? 'Fulfillment setup fee' : 'Funding requirement';
  const late = payable && Date.parse(invoice.due_at) < Date.now();
  const activity: { at: string; title: string; detail: string }[] = [
    { at: invoice.issued_at, title: 'Invoice created', detail: `Invoice ${invoice.invoice_number} was created.` },
    ...payments.map((p) => ({ at: p.created_at, title: 'Payment reported', detail: `${methodLabel(p.method)}, ${formatCents(p.claimed_cents)}.` })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/client" />
      <InvoiceDocument invoice={invoice} company={org.name} lines={lines} howToPay={howToPay} footer={footer} />

      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href={`/client/purchases?org=${org.id}`} className="hover:text-slate-900">Invoices & Payments</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{invoice.invoice_number}</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="font-portal-heading text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">{invoice.invoice_number}</h1><span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-semibold ${stCls}`}><Wallet aria-hidden="true" className="h-4 w-4" />{stLabel}</span></div>
            <p className="text-sm text-slate-500">{about} · Issued {dateOnly(invoice.issued_at)}</p>
          </div>
          <PrintButton className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300" />
        </div>
      </Reveal>

      <Reveal delay={0.08} className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-5">
          <section className={`${card} grid gap-5 sm:grid-cols-2 xl:grid-cols-4`}>
            <Info icon={<Building2 aria-hidden="true" className="h-5 w-5" />} label="Organization"><p className="font-semibold text-slate-900">{org.name}</p></Info>
            <Info icon={<Package aria-hidden="true" className="h-5 w-5" />} label="Order">
              <p className="font-semibold text-slate-900">{invoice.order_number ?? (invoice.kind === 'setup' ? 'Setup fee' : 'Funding')}</p>
              <Link href={invoice.order_id ? `/client/orders/${invoice.order_id}?org=${org.id}` : `/client/fulfillment/setup?org=${org.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline">{invoice.order_id ? 'View order' : 'Fulfillment setup'}<ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" /></Link>
            </Info>
            <Info icon={<Calendar aria-hidden="true" className="h-5 w-5" />} label="Invoice date"><p className="font-semibold text-slate-900">{dateOnly(invoice.issued_at)}</p></Info>
            <Info icon={<Calendar aria-hidden="true" className="h-5 w-5" />} label="Due date"><p className={`font-semibold ${late ? 'text-rose-600' : 'text-slate-900'}`}>{dateOnly(invoice.due_at)}{late ? ' (overdue)' : ''}</p></Info>
          </section>

          <section className={card}>
            <h2 className={h2}>Line items <span className="font-normal text-slate-500">({lines.length})</span></h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <caption className="sr-only">Line items</caption>
                <thead><tr className="bg-slate-50 text-slate-500"><th scope="col" className="rounded-l-lg px-3 py-2 font-semibold">Product</th><th scope="col" className="px-3 py-2 text-right font-semibold">Quantity</th><th scope="col" className="px-3 py-2 text-right font-semibold">Unit price</th><th scope="col" className="rounded-r-lg px-3 py-2 text-right font-semibold">Total</th></tr></thead>
                <tbody>
                  {lines.map((l, idx) => {
                    const product = lineProduct(l.description, products);
                    return (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-3"><span className="flex items-center gap-3">{product ? <ProductThumb name={product.name} image={productImage(product.slug)} className="h-14 w-14" /> : <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Boxes className="h-4 w-4" /></span>}<span className="font-semibold text-slate-900">{l.description}</span></span></td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-900">{l.quantity.toLocaleString('en-US')}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-900">{formatCents(l.unit_price_cents)}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">{formatCents(l.line_total_cents)}</td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="ml-auto mt-3 flex max-w-xs items-baseline justify-between border-t border-slate-100 pt-3"><span className="font-semibold text-slate-900">Total ({invoice.currency})</span><span className="font-portal-heading text-2xl font-extrabold tabular-nums text-slate-900">{formatCents(invoice.total_cents)}</span></div>
            {footer && <p className="mt-3 whitespace-pre-wrap text-xs text-slate-500">{footer}</p>}
            {invoice.status === 'void' && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">This invoice is void{invoice.void_reason ? `: ${invoice.void_reason}` : ''}.</p>}
          </section>

          <section className={card}>
            <h2 className={h2}>Payments</h2>
            {payments.length === 0 ? <p className="mt-3 text-sm text-slate-500">No payments reported yet.</p> : (
              <ul className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <li key={p.payment_id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <span><MethodPill method={p.method} /> <span className="text-xs text-slate-500">reported {dateOnly(p.created_at)}{p.reference ? `, ref ${p.reference}` : ''}</span></span>
                    <span className="inline-flex items-center gap-2">
                      <span className="font-semibold tabular-nums text-slate-900">{formatCents(p.status === 'confirmed' && p.confirmed_cents !== null ? p.confirmed_cents : p.claimed_cents)}</span>
                      <PaymentStatusPill status={p.status} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={card}>
            <h2 className={h2}>Activity</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-slate-100 pl-5">
              {activity.map((a, i) => (
                <li key={`${a.at}-${i}`} className="relative flex flex-wrap justify-between gap-2">
                  <span aria-hidden="true" className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ring-2 ${i === 0 ? 'bg-cyan-500 ring-cyan-100' : 'bg-slate-300 ring-slate-100'}`} />
                  <div><p className="text-sm font-semibold text-slate-900">{a.title}</p><p className="text-sm text-slate-500">{a.detail}</p></div>
                  <span className="text-xs text-slate-500">{a.at.slice(0, 16).replace('T', ' ')} UTC</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-5">
          <section className={card}>
            <h2 className={h2}>Amount due</h2>
            <p className="mt-1 font-portal-heading text-[32px] font-extrabold tabular-nums tracking-tight text-slate-900">{formatCents(balance)}</p>
            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${stCls}`}>{stLabel}</span>
            <dl className="mt-3 divide-y divide-slate-100 text-sm"><Row k="Invoice total" v={formatCents(invoice.total_cents)} /><Row k="Paid (confirmed)" v={formatCents(invoice.paid_cents)} /><Row k="Balance" v={formatCents(balance)} strong /></dl>
            {payable && can_report_payment && (
              <DialogButton key={payments.length} label="I've sent payment" icon={<Send aria-hidden="true" className="h-4 w-4" />} title="Report a payment" description="Tell us what you sent. The invoice is marked paid after our finance team confirms the funds." className={`mt-3 w-full ${PRIMARY}`}>
                <form action={reportPaymentAction} className="space-y-3">
                  <input type="hidden" name="organizationId" value={org.id} />
                  <input type="hidden" name="invoiceId" value={invoice.invoice_id} />
                  <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
                  <label className="block"><span className={lab}>Method</span>
                    <Select name="method" defaultValue="zelle" icons={METHOD_MARKS} className={input}>{PAYMENT_METHODS.map((m) => <option key={m} value={m}>{methodLabel(m)}</option>)}</Select>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label><span className={lab}>Amount sent (USD)</span><input name="amount" required inputMode="decimal" defaultValue={(balance / 100).toFixed(2)} className={input} /></label>
                    <div><span className={lab}>Date sent (optional)</span><DateField name="sentOn" label="Date sent" max={new Date().toISOString().slice(0, 10)} clearable /></div>
                  </div>
                  <label className="block"><span className={lab}>Reference or confirmation number (optional)</span><input name="reference" maxLength={120} className={input} /></label>
                  <label className="block"><span className={lab}>Note (optional)</span><input name="note" maxLength={300} className={input} /></label>
                  <button type="submit" className={`w-full ${PRIMARY}`}>Report payment</button>
                </form>
              </DialogButton>
            )}
            {payable && !can_report_payment && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">Only an organization owner can report a payment.</p>}
          </section>

          <section className={card}>
            <h2 className={h2}>How to pay</h2>
            <div className="mt-3 flex flex-wrap gap-2">{['wire', 'zelle', 'ach'].map((m) => <MethodPill key={m} method={m} />)}</div>
            {howToPay && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-800">{howToPay}</p>}
            <p className="mt-3 text-sm text-slate-500">
              Send the amount due and quote <span className="portal-id">{invoice.invoice_number}</span> as the reference. {howToPay ? '' : 'Your account manager provides the payment details. '}Then report it here.
            </p>
          </section>
        </div>
      </Reveal>
    </div>
  );
}
