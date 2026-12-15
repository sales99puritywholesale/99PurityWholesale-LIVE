import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Check, FileText, MapPin, RotateCcw } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { invoicesList } from '@/lib/portal/billing/server';
import { formatCents } from '@/lib/portal/billing/invoices';
import { InvoiceStatusPill, dateOnly } from '@/components/portal/billing-ui';
import { catalogList, getMyOrganizations, orderGet } from '@/lib/portal/commerce/server';
import { formatUsd } from '@/lib/portal/commerce/pricing';
import { isOrderStatus, STATUS_LABELS } from '@/lib/portal/commerce/orders';
import { productImage } from '@/lib/portal/product-image';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { uuid } from '@/lib/portal/commerce/schemas';
import { Reveal } from '@/components/portal/admin/motion';
import { GrowBar } from '@/components/portal/admin/grow-bar';
import { PrintButton } from '@/components/portal/print-button';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { reorderAction } from '../../dashboard-actions';
import { ZelleBox } from '@/components/portal/client/zelle-box';
import { shipEntries } from '@/lib/portal/ship-to';
import { packLabel } from '@/lib/portal/pack-label';

export const metadata: Metadata = { title: 'Order' };

const CARD = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const H2 = 'font-portal-heading text-lg font-bold text-slate-900';
const PILL: Record<string, string> = { placed: 'bg-amber-50 text-amber-700', confirmed: 'bg-sky-50 text-sky-700', processing: 'bg-cyan-50 text-cyan-700', shipped: 'bg-indigo-50 text-indigo-700', delivered: 'bg-emerald-50 text-emerald-700', cancelled: 'bg-rose-50 text-rose-600' };
const STEPS = [['Order placed', ['placed']], ['Processing', ['confirmed', 'processing']], ['Shipped', ['shipped']], ['Delivered', ['delivered']]] as const;
const label = (s: string) => (isOrderStatus(s) ? STATUS_LABELS[s] : s);
const stamp = (iso: string) => `${new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} UTC`;

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  await requireUser(`/client/orders/${params.id}`);
  if (!uuid.safeParse(params.id).success) notFound();
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) notFound();
  const res = await orderGet(org.id, params.id);
  if (!res.ok) notFound();
  const { order, items, events } = res.data;
  // the invoice of this order (matched by order number in the organization's own invoice list; absent if the list is unavailable)
  const [invs, catalog] = await Promise.all([invoicesList(org.id), catalogList(org.id)]);
  const invoice = invs.ok ? invs.data.invoices.find((i) => i.order_number === order.order_number) : undefined;
  const slugs = new Map(catalog.ok ? catalog.data.items.flatMap((p) => p.variants.map((v) => [v.sku, p.slug] as const)) : []);
  const cancelled = order.status === 'cancelled';
  const reached = STEPS.reduce((n, [, statuses], i) => ((statuses as readonly string[]).includes(order.status) ? i : n), 0);
  const at = (statuses: readonly string[]) => events.find((e) => statuses.includes(e.to_status))?.at;
  const ship = shipEntries(order.ship_to);
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href={`/client/orders?org=${org.id}`} className="flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Orders</Link>
          <h1 className="mt-1 flex flex-wrap items-center gap-3 font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">
            {order.order_number}
            <span className={`rounded-full px-3 py-1 font-portal-body text-xs font-semibold ${PILL[order.status] ?? 'bg-slate-100 text-slate-600'}`}>{label(order.status)}</span>
          </h1>
          <p className="text-[15px] text-slate-500">Placed {stamp(order.created_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <PrintButton className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md" />
          <form action={reorderAction}>
            <input type="hidden" name="organizationId" value={org.id} />
            <input type="hidden" name="orderId" value={params.id} />
            <button type="submit" className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5"><RotateCcw aria-hidden="true" className="h-4 w-4" />Order again</button>
          </form>
        </div>
      </Reveal>

      {!cancelled && (invoice ? invoice.status === 'open' || invoice.status === 'partially_paid' : order.status === 'placed') && (
        <Reveal delay={0.04} className="print:hidden">
          <ZelleBox amount={formatCents(invoice ? invoice.total_cents - invoice.paid_cents : order.total_cents)} reference={order.order_number} />
        </Reveal>
      )}

      <Reveal delay={0.05} className={CARD}>
        {cancelled ? <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">This order was cancelled.</p> : (
          <>
            <ol className="grid grid-cols-4">
              {STEPS.map(([name, statuses], i) => (
                <li key={name} className="flex flex-col items-center text-center">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold ${i <= reached ? 'border-cyan-500 bg-cyan-500 text-white shadow-md shadow-cyan-500/30' : 'border-slate-200 text-slate-400'}`}>{i <= reached ? <Check aria-hidden="true" className="h-5 w-5" /> : i + 1}</span>
                  <span className="mt-2 text-sm font-semibold text-slate-800">{name}</span>
                  <span className="text-xs text-slate-500">{i <= reached && at(statuses) ? stamp(at(statuses)!) : ''}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex"><GrowBar percent={(reached / (STEPS.length - 1)) * 100} label="Order progress" /></div>
          </>
        )}
      </Reveal>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
        <Reveal delay={0.1} className={CARD}>
          <h2 className={H2}>Order Items ({items.length})</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {items.map((i) => {
              const slug = slugs.get(i.sku);
              return (
                <li key={i.sku} className="flex flex-wrap items-center gap-4 py-3">
                  <ProductThumb name={i.product_name} image={slug ? productImage(slug) : undefined} />
                  <div className="min-w-[10rem] flex-1">
                    <p className="font-semibold text-slate-900">{i.product_name}</p>
                    <p className="text-xs text-slate-500">{packLabel(i.spec)} · {i.sku}</p>
                  </div>
                  <p className="text-sm text-slate-600">{`${i.quantity} x ${formatUsd(i.unit_price_cents)}`}</p>
                  <p className="w-28 text-right font-semibold text-slate-900">{formatUsd(i.line_total_cents)}</p>
                </li>
              );
            })}
          </ul>
          {order.total_cents > order.subtotal_cents && (
            <dl className="mt-2 space-y-1 px-4 text-sm text-slate-600">
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums text-slate-900">{formatUsd(order.subtotal_cents)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd className="tabular-nums text-slate-900">{formatUsd(order.total_cents - order.subtotal_cents)}</dd></div>
            </dl>
          )}
          <p className="mt-2 flex items-center justify-between rounded-xl bg-cyan-50 px-4 py-3">
            <span className="font-semibold text-slate-900">Order total ({order.currency})</span>
            <span className="font-portal-heading text-2xl font-extrabold text-slate-900">{formatUsd(order.total_cents)}</span>
          </p>
        </Reveal>

        <div className="space-y-5">
          {invoice && (
            <Reveal delay={0.12} className={CARD}>
              <div className="flex items-center justify-between gap-3"><h2 className={H2}>Invoice</h2><InvoiceStatusPill status={invoice.status} /></div>
              <p className="mt-2 text-sm text-slate-600">{invoice.invoice_number} · {formatCents(invoice.total_cents)} · due {dateOnly(invoice.due_at)}</p>
              <Link href={`/client/purchases/${invoice.invoice_id}?org=${org.id}`} className="mt-3 flex items-center justify-center gap-2 rounded-full border border-slate-200 py-2.5 text-sm font-semibold text-slate-800 transition-all hover:border-cyan-300 hover:bg-cyan-50 print:hidden"><FileText aria-hidden="true" className="h-4 w-4 text-cyan-600" />View invoice</Link>
            </Reveal>
          )}
          <Reveal delay={0.15} className={CARD}>
            <h2 className={`${H2} flex items-center gap-2`}><MapPin aria-hidden="true" className="h-4 w-4 text-cyan-600" />Ship to</h2>
            <address className="mt-2 text-sm not-italic leading-relaxed text-slate-700">{ship.map(([k, v]) => <span key={k} className="block">{v}</span>)}</address>
            {order.notes && <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">Notes: {order.notes}</p>}
          </Reveal>
          <Reveal delay={0.18} className={CARD}>
            <h2 className={H2}>History</h2>
            <ol className="mt-3 space-y-3 border-l-2 border-slate-100 pl-4">
              {events.map((e, idx) => (
                <li key={idx} className="relative text-sm">
                  <span aria-hidden="true" className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-cyan-500" />
                  <span className="block font-semibold text-slate-800">{label(e.to_status)}</span>
                  <span className="text-xs text-slate-500">{stamp(e.at)}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
