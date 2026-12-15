'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Download, FileText, MoreHorizontal, PackageCheck, RotateCcw, Search, ShoppingCart, Truck, Wallet, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import type { Export } from '@/app/(portal)/client/export-actions';
import type { CustomerOrder, OrdersPage } from '@/lib/portal/commerce/customer-orders';
import type { ListQuery } from '@/lib/portal/commerce/list-query';
import { formatUsd } from '@/lib/portal/commerce/pricing';
import { isOrderStatus, STATUS_LABELS } from '@/lib/portal/commerce/orders';
import { cn } from '@/lib/portal/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { DateRangeControls } from '../admin/date-range';
import { CountUp, Reveal } from '../admin/motion';
import { downloadCsv, useListNav } from './use-list-nav';
import { Vial } from './vial';
import { shipEntries } from '@/lib/portal/ship-to';
import { packLabel } from '@/lib/portal/pack-label';

const PER = 10;
const CARD = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const PILL: Record<string, string> = { placed: 'bg-amber-50 text-amber-700', confirmed: 'bg-sky-50 text-sky-700', processing: 'bg-cyan-50 text-cyan-700', shipped: 'bg-indigo-50 text-indigo-700', delivered: 'bg-emerald-50 text-emerald-700', cancelled: 'bg-rose-50 text-rose-600' };
const INVOICE: Record<string, [string, string]> = { open: ['Unpaid', 'bg-amber-50 text-amber-700'], partially_paid: ['Part paid', 'bg-sky-50 text-sky-700'], paid: ['Paid', 'bg-emerald-50 text-emerald-700'], void: ['Void', 'bg-slate-100 text-slate-500'] };
const TABS: readonly { key: keyof OrdersPage['counts']; label: string }[] = [
  { key: 'all', label: 'All Orders' }, { key: 'placed', label: 'Placed' }, { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' }, { key: 'delivered', label: 'Delivered' }, { key: 'cancelled', label: 'Cancelled' },
];
const STEPS = [['Order placed', ['placed']], ['Processing', ['confirmed', 'processing']], ['Shipped', ['shipped']], ['Delivered', ['delivered']]] as const;

const label = (s: string) => (isOrderStatus(s) ? STATUS_LABELS[s] : s);
const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const stamp = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });

type Reorder = (data: FormData) => Promise<void>;

function Change({ now, before }: { now: number; before: number }) {
  if (before <= 0) return null;
  const pct = ((now - before) / before) * 100;
  return <span title="Last 30 days compared with the 30 before" className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', pct >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700')}>{pct >= 0 ? '↑' : '↓'} {Math.abs(pct).toFixed(1)}%</span>;
}

function Stat({ icon: Icon, tint, value, kind, title, children }: { icon: LucideIcon; tint: string; value: number; kind: 'int' | 'money'; title: string; children?: React.ReactNode }) {
  return (
    <div className={cn(CARD, 'flex h-full items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]')}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', tint)}><Icon aria-hidden="true" className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="truncate font-portal-heading text-2xl font-extrabold text-slate-900"><CountUp value={value} kind={kind} /></p>
        <p className="flex flex-wrap items-center gap-2 text-[13px] text-slate-500">{title}{children}</p>
      </div>
    </div>
  );
}

function Detail({ order, detailed, organizationId, images }: { order: CustomerOrder; detailed: boolean; organizationId: string; images: Readonly<Record<string, string>> }) {
  const reduce = useReducedMotion();
  const cancelled = order.status === 'cancelled';
  const reached = STEPS.reduce((n, [, statuses], i) => ((statuses as readonly string[]).includes(order.status) ? i : n), 0);
  const at = (statuses: readonly string[]) => order.events.find((e) => statuses.includes(e.status))?.at;
  const invoice = order.invoice ? INVOICE[order.invoice.status] : undefined;
  return (
    <motion.aside key={order.order_id} initial={reduce ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className={cn(CARD, 'p-5')} aria-label={`Order ${order.order_number}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Order #{order.order_number}</h2>
          <p className="text-xs text-slate-500">Placed {stamp(order.created_at)} UTC</p>
        </div>
        {invoice && <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', invoice[1])}>{invoice[0]}</span>}
      </div>
      {cancelled ? <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">This order was cancelled.</p> : (
        <ol className="mt-5 grid grid-cols-4">
          {STEPS.map(([name, statuses], i) => (
            <li key={name} className="relative flex flex-col items-center text-center">
              {i > 0 && <span aria-hidden="true" className="absolute right-1/2 top-[11px] h-0.5 w-full bg-slate-200">{i <= reached && <motion.span className="block h-full bg-cyan-500" initial={reduce ? false : { width: 0 }} animate={{ width: '100%' }} transition={{ duration: 0.4, delay: i * 0.25 }} />}</span>}
              <span className={cn('relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2', i <= reached ? 'border-cyan-500 bg-cyan-500 text-white' : 'border-slate-300 bg-white')}>{i <= reached && <Check aria-hidden="true" className="h-3.5 w-3.5" />}</span>
              <span className="mt-1.5 text-[11px] font-semibold text-slate-800">{name}</span>
              <span className="text-[10px] text-slate-500">{i <= reached && at(statuses) ? stamp(at(statuses)!) : ''}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <h3 className="text-sm font-semibold text-slate-900">Order Items ({order.items.length})</h3>
        <p className="text-sm font-semibold text-slate-900">Total: {formatUsd(order.total_cents)}</p>
      </div>
      {!detailed ? <p className="py-6 text-center text-sm text-slate-500">Items are not available right now.</p> : (
        <ul className="mt-1 max-h-72 divide-y divide-slate-100 overflow-y-auto">
          {order.items.map((i) => (
            <li key={i.sku} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {images[i.slug] ? <img src={`/product-images/${encodeURI(images[i.slug]!)}`} alt="" loading="lazy" className="h-full w-full object-contain" /> : <Vial name={i.name} className="h-full w-auto" />}
              </span>
              <span className="min-w-0 flex-1"><span className="block truncate font-medium text-slate-900">{i.name}</span><span className="text-xs text-slate-500">{packLabel(i.spec)} · {i.quantity} x {formatUsd(i.unit_cents)}</span></span>
              <span className="font-semibold text-slate-900">{formatUsd(i.line_cents)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-500">Ship to</p>
          <address className="not-italic text-slate-800">{Object.keys(order.ship_to).length ? shipEntries(order.ship_to).flatMap(([k]) => (order.ship_to[k] ? [<span key={k} className="block">{order.ship_to[k]}</span>] : [])) : '—'}</address>
        </div>
        <div className="self-start rounded-xl bg-cyan-50 px-4 py-3">
          <p className="flex justify-between font-semibold text-slate-900"><span>Order total</span><span>{formatUsd(order.total_cents)}</span></p>
          {order.invoice && <Link href={`/client/purchases/${order.invoice.invoice_id}?org=${organizationId}`} className="mt-1 block text-xs font-semibold text-cyan-700 hover:underline">Invoice {order.invoice.invoice_number} →</Link>}
        </div>
      </div>
      <Link href={`/client/orders/${order.order_id}?org=${organizationId}`} className="mt-4 block rounded-full border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-800 transition-all hover:border-cyan-300 hover:bg-cyan-50">Open full order</Link>
    </motion.aside>
  );
}

/** Orders list with the chosen order beside it. Filtering, search and paging happen in the database; the export reads every matching order. */
export function CustomerOrdersBoard({ data, query, detailed, organizationId, images, today, reorder, exportRows }: {
  data: OrdersPage; query: ListQuery; detailed: boolean; organizationId: string; images: Readonly<Record<string, string>>; today: string; reorder: Reorder;
  exportRows: (organizationId: string, query: ListQuery) => Promise<Export>;
}) {
  const { orders: rows, matching, counts, totals } = data;
  const { go, search, text, pending } = useListNav(organizationId, query);
  const [chosen, setChosen] = useState(rows[0]?.order_id);
  const [exporting, setExporting] = useState<'busy' | 'failed' | 'cut' | null>(null);
  const [, start] = useTransition();
  const pages = Math.max(1, Math.ceil(matching / PER));
  const at = query.page;
  const current = rows.find((o) => o.order_id === chosen) ?? rows[0];

  const again = (id: string) => { const f = new FormData(); f.set('organizationId', organizationId); f.set('orderId', id); start(() => reorder(f)); };
  const exportCsv = async () => {
    setExporting('busy');
    try {
      const r = await exportRows(organizationId, { ...query, q: text });
      if (!r.ok) return setExporting('failed');
      downloadCsv(`orders-${today}.csv`, [['Order', 'Date', 'Status', 'Items', 'Total USD', 'Invoice'], ...r.rows]);
      setExporting(r.truncated ? 'cut' : null);
    } catch {
      setExporting('failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0.04}><Stat icon={ShoppingCart} tint="bg-orange-100 text-orange-500" value={totals.count} kind="int" title="Total Orders"><Change now={totals.recent_count} before={totals.before_count} /></Stat></Reveal>
        <Reveal delay={0.09}><Stat icon={Wallet} tint="bg-violet-100 text-violet-600" value={totals.value_cents} kind="money" title="Total Order Value"><Change now={totals.recent_cents} before={totals.before_cents} /></Stat></Reveal>
        <Reveal delay={0.14}><Stat icon={Truck} tint="bg-sky-100 text-sky-600" value={totals.shipped} kind="int" title="On the way" /></Reveal>
        <Reveal delay={0.19}><Stat icon={PackageCheck} tint="bg-emerald-100 text-emerald-600" value={totals.delivered} kind="int" title="Delivered Orders" /></Reveal>
      </div>

      <div role="group" aria-label="Order status" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} type="button" aria-pressed={query.tab === t.key} onClick={() => go({ tab: t.key })}
            className={cn('rounded-full border px-4 py-2 text-sm font-semibold transition-all', query.tab === t.key ? 'border-cyan-600 bg-cyan-600 text-white shadow-md shadow-cyan-600/25' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300')}>
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <DateRangeControls from={query.from} to={query.to} today={today} onChange={(from, to) => go({ from, to })} />
        {(query.from || query.to) && <button type="button" onClick={() => go({ from: '', to: '' })} className="text-sm font-semibold text-cyan-700 hover:underline">All dates</button>}
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search orders</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={text} maxLength={60} onChange={(e) => search(e.target.value)} placeholder="Search by order #, product or SKU..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
        </label>
        <button type="button" onClick={exportCsv} disabled={!detailed || matching === 0 || exporting === 'busy'} className="flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40"><Download aria-hidden="true" className="h-4 w-4" />{exporting === 'busy' ? 'Exporting…' : 'Export CSV'}</button>
        {exporting === 'failed' && <p role="alert" className="w-full text-right text-xs text-rose-600">The export did not work. Please try again.</p>}
        {exporting === 'cut' && <p role="status" className="w-full text-right text-xs text-amber-700">The file holds the first 10,000 orders. Narrow the dates to export the rest.</p>}
      </div>

      <div className="grid items-start gap-4 2xl:grid-cols-[1.35fr_1fr] xl:grid-cols-[1.2fr_1fr]">
        <section className={cn(CARD, 'overflow-hidden transition-opacity', pending && 'opacity-60')} aria-busy={pending}>
          {rows.length === 0 ? <p className="px-6 py-16 text-center text-sm text-slate-500">{totals.count === 0 ? 'No orders yet. Orders you place from the shop appear here.' : 'No orders match these filters.'}</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <thead><tr className="border-b border-slate-100 text-left text-xs text-slate-500">{['Order #', 'Date', 'Items', 'Total', 'Status', 'Actions'].map((h) => <th key={h} className="px-3 py-3 font-medium first:pl-5">{h}</th>)}</tr></thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {rows.map((o) => (
                      <motion.tr key={o.order_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setChosen(o.order_id)}
                        className={cn('cursor-pointer border-b border-slate-100 transition-colors last:border-0', current?.order_id === o.order_id ? 'bg-cyan-50' : 'hover:bg-slate-50')}>
                        <td className="whitespace-nowrap py-3 pl-5 pr-3"><button type="button" aria-pressed={current?.order_id === o.order_id} onClick={() => setChosen(o.order_id)} className="font-semibold text-cyan-700 hover:underline">{o.order_number}</button></td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600">{day(o.created_at)}</td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600">{detailed ? `${o.items.length} item${o.items.length === 1 ? '' : 's'}` : '—'}</td>
                        <td className="px-3 py-3 font-semibold text-slate-900">{formatUsd(o.total_cents)}</td>
                        <td className="px-3 py-3"><span className={cn('rounded-full px-3 py-1 text-xs font-semibold', PILL[o.status] ?? 'bg-slate-100 text-slate-600')}>{label(o.status)}</span></td>
                        <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><button type="button" aria-label={`Actions for ${o.order_number}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white hover:text-slate-900"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild><Link href={`/client/orders/${o.order_id}?org=${organizationId}`}><FileText aria-hidden="true" />Open full order</Link></DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => again(o.order_id)}><RotateCcw aria-hidden="true" />Order again</DropdownMenuItem>
                              {o.invoice && <DropdownMenuItem asChild><Link href={`/client/purchases/${o.invoice.invoice_id}?org=${organizationId}`}><Wallet aria-hidden="true" />View invoice</Link></DropdownMenuItem>}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <p>{rows.length ? `Showing ${(at - 1) * PER + 1} – ${(at - 1) * PER + rows.length} of ${matching} orders` : 'Showing 0 orders'}</p>
            <div className="flex items-center gap-2">
              <button type="button" disabled={at <= 1} onClick={() => go({ page: at - 1 })} aria-label="Previous page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
              <span>Page {at} of {pages}</span>
              <button type="button" disabled={at >= pages} onClick={() => go({ page: at + 1 })} aria-label="Next page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
            </div>
          </div>
        </section>
        {current && <Detail order={current} detailed={detailed} organizationId={organizationId} images={images} />}
      </div>
    </div>
  );
}
