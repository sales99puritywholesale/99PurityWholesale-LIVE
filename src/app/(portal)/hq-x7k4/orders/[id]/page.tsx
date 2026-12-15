import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronLeft, ChevronRight, ClipboardList, CreditCard, FileText, Flag, History, MapPin, Package, ShoppingCart, Truck, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminInvoicesList } from '@/lib/portal/billing/server';
import { formatCents } from '@/lib/portal/billing/invoices';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminOrderGet, adminOrdersList } from '@/lib/portal/commerce/server';
import { adminOrgsOverview } from '@/lib/portal/admin-ops/server';
import { formatE4, formatUsd } from '@/lib/portal/commerce/pricing';
import { ORDER_STATUSES, ORDER_TRANSITIONS, STATUS_LABELS, isOrderStatus } from '@/lib/portal/commerce/orders';
import { uuid } from '@/lib/portal/commerce/schemas';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { initials, tone } from '@/components/portal/admin/avatar';
import { CopyButton } from '@/components/portal/admin/copy-button';
import { Reveal } from '@/components/portal/admin/motion';
import { OrderMoreActions } from '@/components/portal/admin/order-more-actions';
import { OrgDetailTabs, type OrgTab } from '@/components/portal/admin/org-detail-tabs';
import { setOrderStatusAction } from '../../commerce-actions';
import { Select } from '@/components/portal/ui/select';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { skuImage } from '@/lib/portal/billing/email-image';
import { shipEntries } from '@/lib/portal/ship-to';
import { packLabel } from '@/lib/portal/pack-label';

export const metadata: Metadata = { title: 'Order' };

const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const STATUS_CLS: Record<string, string> = { placed: 'bg-emerald-100 text-emerald-700', confirmed: 'bg-sky-100 text-sky-700', processing: 'bg-blue-100 text-blue-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-rose-100 text-rose-700' };
const when = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false, timeZone: 'UTC' });
const ACTOR: Record<string, string> = { organization_user: 'Customer', staff: 'Staff', system: 'System' };
const markup = (type: 'percent' | 'fixed' | null, e4: number | null, amount: number) =>
  type === null || e4 === null ? 'None' : `${type === 'percent' ? `${formatE4(e4)}%` : formatUsd(Math.round(e4 / 100))} = ${formatUsd(amount)}`;

const Head = ({ icon, title, aside }: { icon: ReactNode; title: string; aside?: ReactNode }) => (
  <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{icon}</span><h2 className="font-portal-heading text-lg font-bold text-slate-900">{title}</h2>{aside && <span className="ml-auto">{aside}</span>}</div>
);
const Stat = ({ icon, bg, label, children }: { icon: ReactNode; bg: string; label: string; children: ReactNode }) => (
  <div className="h-full rounded-2xl border border-white bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]">
    <div className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg}`}>{icon}</span><p className="text-sm font-medium text-slate-600">{label}</p></div>
    <div className="mt-3 font-portal-heading text-[26px] font-extrabold leading-tight tracking-tight text-slate-900">{children}</div>
  </div>
);
const Pill = ({ cls, children }: { cls: string; children: ReactNode }) => <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{children}</span>;

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  const path = `/hq-x7k4/orders/${params.id}`;
  await requireStaffCapability(path, 'org.read');
  if (!uuid.safeParse(params.id).success) notFound();
  const res = await adminOrderGet(params.id);
  if (!res.ok) notFound();
  const { order, items, events } = res.data;
  const ctx = await getStaffAccessContext();
  const canManage = evaluateCapability(ctx, 'fulfillment.process').allowed;
  const canBill = evaluateCapability(ctx, 'org.billing.read').allowed;
  const next = isOrderStatus(order.status) ? ORDER_TRANSITIONS[order.status] : [];

  // The invoice of this order (only for staff who may read billing: the list function denies everyone else, so nothing is shown to them).
  const invs = canBill ? await adminInvoicesList(null) : null;
  const invoice = invs && invs.ok ? invs.data.invoices.find((i) => i.order_number === order.order_number) : undefined;
  // Fulfillment setup of the ordering organization, and the neighbouring orders for the arrows.
  const [orgs, list] = await Promise.all([adminOrgsOverview(), adminOrdersList(null)]);
  const onboarding = orgs.ok ? (orgs.data.organizations.find((o) => o.id === order.organization_id)?.onboarding ?? null) : undefined;
  const all = list.ok ? list.data.orders : [];
  const idx = all.findIndex((o) => o.order_id === order.order_id);
  const newer = idx > 0 ? all[idx - 1] : undefined;
  const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined;

  const units = items.reduce((s, i) => s + i.quantity, 0);
  const stLabel = isOrderStatus(order.status) ? STATUS_LABELS[order.status] : order.status;
  const pay = !canBill ? null : !invoice ? { label: 'No invoice yet', cls: 'bg-slate-100 text-slate-600' }
    : invoice.status === 'paid' ? { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' } : invoice.status === 'partially_paid' ? { label: 'Partially Paid', cls: 'bg-sky-100 text-sky-700' }
    : invoice.status === 'void' ? { label: 'Void', cls: 'bg-slate-100 text-slate-600' } : { label: 'Waiting for Payment', cls: 'bg-amber-100 text-amber-700' };
  const ful = onboarding === undefined ? null : onboarding === 'live' ? { label: 'Live', cls: 'text-emerald-600' } : onboarding ? { label: 'In Setup', cls: 'text-sky-600' } : { label: 'Not Started', cls: 'text-slate-600' };
  const paidPct = invoice && invoice.total_cents > 0 ? Math.min(100, Math.round((invoice.paid_cents / invoice.total_cents) * 100)) : 0;
  const shipTo = shipEntries(order.ship_to);

  const itemsCard = (
    <section className={card}>
      <Head icon={<Package aria-hidden="true" className="h-[18px] w-[18px]" />} title="Items (Price Snapshot)" aside={<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{items.length} item{items.length === 1 ? '' : 's'}</span>} />
      <ul className="mt-3 divide-y divide-slate-100">
        {items.map((i) => (
          <li key={i.sku} className="flex gap-4 py-4">
            <ProductThumb name={i.product_name} image={skuImage(i.sku, i.spec)} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="font-semibold text-slate-900">{i.product_name} {packLabel(i.spec)}</p>
                <p className="text-sm tabular-nums text-slate-600">{i.quantity.toLocaleString('en-US')} × {formatUsd(i.unit_price_cents)}</p>
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="text-xs text-slate-500">{i.sku}</p>
                <p className="font-semibold tabular-nums text-slate-900">{formatUsd(i.line_total_cents)}</p>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Base: {formatUsd(i.base_price_cents)} <span className="px-1 text-slate-300">|</span> Org. Markup: {markup(i.pricing.org_type, i.pricing.org_value_e4, i.pricing.org_amount)} <span className="px-1 text-slate-300">|</span> Rep. Markup: {markup(i.pricing.rep_type, i.pricing.rep_value_e4, i.pricing.rep_amount)}{i.pricing.rep_clamped ? ' (clamped to bounds)' : ''} <span className="px-1 text-slate-300">|</span> Floor: {formatUsd(i.floor_cents)}{i.pricing.floor_applied ? ' (applied)' : ''}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between rounded-xl bg-gradient-to-r from-slate-50 to-sky-50 px-4 py-3.5"><span className="font-semibold text-slate-900">Total ({order.currency})</span><span className="font-portal-heading text-xl font-extrabold tabular-nums text-slate-900">{formatUsd(order.total_cents)}</span></div>
    </section>
  );

  const shipCard = (
    <section className={card}>
      <Head icon={<MapPin aria-hidden="true" className="h-[18px] w-[18px]" />} title="Ship To" aside={shipTo.length ? <CopyButton text={shipTo.map(([, v]) => v).join('\n')} label="Copy address" /> : null} />
      <address className="mt-3 space-y-0.5 text-sm not-italic text-slate-700">{shipTo.map(([k, v], n) => <div key={k} className={n === 0 ? 'font-semibold text-slate-900' : undefined}>{v}</div>)}</address>
      {order.notes && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">Customer notes: {order.notes}</p>}
    </section>
  );

  const summaryCard = (
    <section className={card}>
      <Head icon={<ClipboardList aria-hidden="true" className="h-[18px] w-[18px]" />} title="Order Summary" />
      <dl className="mt-3 text-sm">
        <div className="flex justify-between py-2"><dt className="text-slate-500">Subtotal</dt><dd className="font-medium tabular-nums text-slate-900">{formatUsd(order.subtotal_cents)}</dd></div>
        <div className="flex justify-between py-2"><dt className="text-slate-500">Shipping</dt><dd className="font-medium tabular-nums text-slate-900">{formatUsd(order.total_cents - order.subtotal_cents)}</dd></div>
        <div className="mt-1 flex justify-between rounded-xl bg-slate-50 px-3 py-2.5"><dt className="font-semibold text-slate-900">Total ({order.currency})</dt><dd className="font-bold tabular-nums text-slate-900">{formatUsd(order.total_cents)}</dd></div>
      </dl>
    </section>
  );

  const statusCard = (
    <section className={card}>
      <Head icon={<Flag aria-hidden="true" className="h-[18px] w-[18px]" />} title="Status" />
      <div className="mt-3 flex items-center justify-between text-sm"><span className="text-slate-500">Current Status</span><Pill cls={STATUS_CLS[order.status] ?? 'bg-slate-100 text-slate-700'}>{stLabel}</Pill></div>
      {next.length === 0 ? (
        <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">This order is in a final state.</p>
      ) : canManage ? (
        <form action={setOrderStatusAction} className="mt-4 space-y-3">
          <input type="hidden" name="orderId" value={order.order_id} />
          <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-600">Change Status To</span>
            <Select name="to" className={input} defaultValue={next[0]}>{ORDER_STATUSES.map((s) => <option key={s} value={s} disabled={!next.includes(s)}>{STATUS_LABELS[s]}{s === order.status ? ' (current)' : ''}</option>)}</Select>
            <span className="mt-1.5 block text-xs text-slate-500">Orders move one step at a time, so greyed-out statuses cannot be picked from {stLabel}.</span>
          </label>
          <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-600">Note (optional, visible to staff)</span>
            <textarea name="note" maxLength={300} rows={3} placeholder="Add a note about this status change..." className={`${input} resize-y`} />
          </label>
          <button type="submit" className="w-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5">Update Status</button>
        </form>
      ) : <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">Your role can view this order but not change its status.</p>}
    </section>
  );

  const invoiceCard = invoice ? (
    <section className={card}>
      <Head icon={<FileText aria-hidden="true" className="h-[18px] w-[18px]" />} title="Invoice" aside={pay ? <Pill cls={pay.cls}>{pay.label}</Pill> : null} />
      <p className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm"><Link href={`/hq-x7k4/invoices/${invoice.invoice_id}`} className="font-semibold text-indigo-600 hover:underline">{invoice.invoice_number}</Link><span className="text-slate-600">{formatCents(invoice.paid_cents)} of {formatCents(invoice.total_cents)} paid</span></p>
      <div className="mt-3 flex items-center gap-3"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500" style={{ width: `${paidPct}%` }} /></div><span className="text-xs font-semibold tabular-nums text-slate-600">{paidPct}%</span></div>
    </section>
  ) : null;

  const historyCard = (
    <section className={card}>
      <Head icon={<History aria-hidden="true" className="h-[18px] w-[18px]" />} title="History" />
      <ol className="mt-4 space-y-4 border-l-2 border-slate-100 pl-5">
        {[...events].reverse().map((e, n) => (
          <li key={`${e.at}-${n}`} className="relative">
            <span aria-hidden="true" className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ring-2 ${n === 0 ? 'bg-cyan-500 ring-cyan-100' : 'bg-slate-300 ring-slate-100'}`} />
            <p className="text-sm font-semibold text-slate-900">{isOrderStatus(e.to_status) ? STATUS_LABELS[e.to_status] : e.to_status}</p>
            <p className="text-xs text-slate-500">{when(e.at)} · {ACTOR[e.actor_kind] ?? e.actor_kind}</p>
            {e.note && <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">{e.note}</p>}
          </li>
        ))}
      </ol>
    </section>
  );

  const overview = (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">{itemsCard}<div className="grid gap-5 md:grid-cols-2">{shipCard}{summaryCard}</div></div>
      <div className="space-y-5">{statusCard}{invoiceCard}{historyCard}</div>
    </div>
  );

  const fulfillmentTab = (
    <section className={`${card} max-w-2xl`}>
      <Head icon={<Truck aria-hidden="true" className="h-[18px] w-[18px]" />} title="Fulfillment" />
      <dl className="mt-3 divide-y divide-slate-100 text-sm">
        <div className="grid grid-cols-[11rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Fulfillment setup</dt><dd className={`font-semibold ${ful?.cls ?? 'text-slate-600'}`}>{ful?.label ?? 'Unavailable'}</dd></div>
        <div className="grid grid-cols-[11rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Order status</dt><dd className="font-semibold text-slate-900">{stLabel}</dd></div>
        <div className="grid grid-cols-[11rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Ship to</dt><dd className="font-medium text-slate-900">{shipTo.map(([, v]) => v).join(', ') || '—'}</dd></div>
      </dl>
      <Link href={`/hq-x7k4/fulfillment/${order.organization_id}`} className="mt-4 inline-flex rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow">Open fulfillment setup</Link>
    </section>
  );

  const invoiceTab = (
    <div className="max-w-2xl space-y-5">
      {invoiceCard ?? <section className={card}><Head icon={<FileText aria-hidden="true" className="h-[18px] w-[18px]" />} title="Invoice" /><p className="mt-3 text-sm text-slate-500">{canBill ? 'No invoice has been issued for this order yet.' : 'Invoices are visible to staff with billing access.'}</p></section>}
    </div>
  );

  const ic = 'h-4 w-4';
  const tabs: OrgTab[] = [
    { id: 'overview', label: 'Overview', icon: <ShoppingCart aria-hidden="true" className={ic} /> },
    { id: 'fulfillment', label: 'Fulfillment', icon: <Truck aria-hidden="true" className={ic} /> },
    { id: 'invoice', label: 'Invoice', icon: <FileText aria-hidden="true" className={ic} /> },
    { id: 'history', label: 'History', icon: <History aria-hidden="true" className={ic} /> },
  ];
  const panels: Record<string, ReactNode> = { overview, fulfillment: fulfillmentTab, invoice: invoiceTab, history: <div className="max-w-2xl">{historyCard}</div> };

  const arrow = 'flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:text-cyan-700 hover:shadow';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext={path} />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/orders" className="hover:text-slate-900">Orders</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{order.order_number}</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3"><h1 className="font-portal-heading text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">{order.order_number}</h1><CopyButton text={order.order_number} label="Copy order number" /></div>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <Link href={`/hq-x7k4/organizations/${order.organization_id}`} className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-0.5 pl-0.5 pr-3 font-medium text-slate-800 hover:bg-slate-100"><span aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${tone(order.organization_name)}`}>{initials(order.organization_name)}</span>{order.organization_name} ({order.organization_code})</Link>
              <span>· Placed {when(order.created_at)}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Pill cls={`${STATUS_CLS[order.status] ?? 'bg-slate-100 text-slate-700'} !px-4 !py-1.5 !text-sm`}>● {stLabel}</Pill>
            <OrderMoreActions orderNumber={order.order_number} organizationId={order.organization_id} invoiceId={invoice?.invoice_id ?? null} />
            {newer ? <Link href={`/hq-x7k4/orders/${newer.order_id}`} prefetch={false} aria-label="Newer order" className={arrow}><ChevronLeft aria-hidden="true" className="h-5 w-5" /></Link> : <span aria-hidden="true" className={`${arrow} opacity-40`}><ChevronLeft className="h-5 w-5" /></span>}
            {older ? <Link href={`/hq-x7k4/orders/${older.order_id}`} prefetch={false} aria-label="Older order" className={arrow}><ChevronRight aria-hidden="true" className="h-5 w-5" /></Link> : <span aria-hidden="true" className={`${arrow} opacity-40`}><ChevronRight className="h-5 w-5" /></span>}
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Stat icon={<ShoppingCart aria-hidden="true" className="h-5 w-5 text-sky-600" />} bg="bg-sky-100" label="Total Items">{units.toLocaleString('en-US')}</Stat>
          <Stat icon={<Wallet aria-hidden="true" className="h-5 w-5 text-violet-600" />} bg="bg-violet-100" label="Order Value">{formatUsd(order.total_cents)}</Stat>
          <Stat icon={<CreditCard aria-hidden="true" className="h-5 w-5 text-orange-500" />} bg="bg-orange-100" label="Payment Status">{pay ? <Pill cls={pay.cls}>{pay.label}</Pill> : <span className="text-base text-slate-400">Hidden for your role</span>}</Stat>
          <Stat icon={<Truck aria-hidden="true" className="h-5 w-5 text-emerald-600" />} bg="bg-emerald-100" label="Fulfillment"><span className={`text-xl ${ful?.cls ?? 'text-slate-400'}`}>{ful?.label ?? '—'}</span></Stat>
          <Stat icon={<Calendar aria-hidden="true" className="h-5 w-5 text-indigo-600" />} bg="bg-indigo-100" label="Order Date"><span className="text-xl">{when(order.created_at)}</span></Stat>
        </div>
      </Reveal>

      <Reveal delay={0.1}><OrgDetailTabs tabs={tabs} panels={panels} /></Reveal>
    </div>
  );
}
