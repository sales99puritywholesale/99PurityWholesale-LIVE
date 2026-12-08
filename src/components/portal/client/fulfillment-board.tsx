'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock3, ExternalLink, Package, Search, Truck, XCircle, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { FulfillmentPage } from '@/lib/portal/inventory/customer-fulfillment';
import type { ListQuery } from '@/lib/portal/commerce/list-query';
import { customerLabel } from '@/lib/portal/inventory/fulfillment';
import { trackingUrl } from '@/lib/portal/inventory/tracking';
import { cn } from '@/lib/portal/utils';
import { DateRangeControls } from '../admin/date-range';
import { CountUp, Reveal } from '../admin/motion';
import { useListNav } from './use-list-nav';

const PER = 10;
const CARD = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const STATS: readonly [keyof FulfillmentPage['counts'], string, LucideIcon, string][] = [
  ['all', 'Total Orders', Package, 'bg-sky-100 text-sky-600'], ['processing', 'Processing', Clock3, 'bg-violet-100 text-violet-600'], ['shipped', 'Shipped', Truck, 'bg-cyan-100 text-cyan-600'],
  ['delivered', 'Delivered', CheckCircle2, 'bg-emerald-100 text-emerald-600'], ['cancelled', 'Cancelled', XCircle, 'bg-rose-100 text-rose-500'],
];
const TABS = [['all', 'All Orders'], ['processing', 'Processing'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']] as const;
export const FO_PILL = (status: string) => (status === 'cancelled' ? 'bg-rose-100 text-rose-700' : status === 'delivered' ? 'bg-emerald-100 text-emerald-700' : status === 'shipped' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700');

/** Fulfillment orders. Filtering, search and paging happen in the database. */
export function FulfillmentBoard({ data, query, organizationId, today }: { data: FulfillmentPage; query: ListQuery; organizationId: string; today: string }) {
  const reduce = useReducedMotion();
  const { go, search, text, pending } = useListNav(organizationId, query);
  const { orders: rows, matching, counts, totals } = data;
  const pages = Math.max(1, Math.ceil(matching / PER));
  const at = query.page;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {STATS.map(([key, title, Icon, tint], i) => (
          <Reveal key={key} delay={0.04 * i}>
            <div className={cn(CARD, 'flex h-full items-center gap-3 p-4 transition-all duration-300 hover:-translate-y-1')}>
              <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', tint)}><Icon aria-hidden="true" className="h-5 w-5" /></span>
              <div><p className="font-portal-heading text-2xl font-extrabold text-slate-900"><CountUp value={totals[key]} kind="int" /></p><p className="text-sm text-slate-600">{title}</p></div>
            </div>
          </Reveal>
        ))}
      </div>

      <div role="tablist" aria-label="Order status" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {TABS.map(([key, name]) => (
          <button key={key} type="button" role="tab" aria-selected={query.tab === key} onClick={() => go({ tab: key })} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', query.tab === key ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {name}<span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', query.tab === key ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-600')}>{counts[key]}</span>
            {query.tab === key && <motion.span {...(reduce ? {} : { layoutId: 'client-fo-tab' })} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" />}
          </button>
        ))}
      </div>

      <Reveal delay={0.1} className={CARD}>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search fulfillment orders</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={text} maxLength={60} onChange={(e) => search(e.target.value)} placeholder="Search by order, reference, destination or SKU..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
          </label>
          <DateRangeControls from={query.from} to={query.to} today={today} onChange={(from, to) => go({ from, to })} />
          {(query.from || query.to) && <button type="button" onClick={() => go({ from: '', to: '' })} className="text-sm font-semibold text-cyan-700 hover:underline">All time</button>}
        </div>
        {rows.length === 0 ? <p className="border-t border-slate-100 px-6 py-16 text-center text-sm text-slate-500">{totals.all === 0 ? 'No fulfillment orders yet. Orders you send through the API appear here.' : 'No orders match these filters.'}</p> : (
          <div className={cn('overflow-x-auto transition-opacity', pending && 'opacity-60')} aria-busy={pending}>
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead><tr className="border-y border-slate-100 text-slate-500">{['Order', 'Created', 'Destination', 'Items', 'Status', 'Tracking', ''].map((h, i) => <th key={i} scope="col" className="px-4 py-3 font-semibold first:pl-6">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {rows.map((o) => {
                    const url = trackingUrl(o.carrier, o.tracking_number);
                    const href = `/client/fulfillment/orders/${o.id}?org=${organizationId}`;
                    return (
                      <motion.tr key={o.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-b border-slate-100 last:border-0 hover:bg-cyan-50/40">
                        <td className="whitespace-nowrap py-4 pl-6 pr-4"><Link href={href} className="block font-semibold text-indigo-600 hover:underline">{o.order_number}</Link><span className="text-xs text-slate-500">Ref {o.external_ref}</span></td>
                        <td className="whitespace-nowrap px-4 py-4 tabular-nums text-slate-700">{o.created_at.slice(0, 10)}</td>
                        <td className="max-w-[16rem] truncate px-4 py-4 text-slate-700">{o.destination || '—'}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">{o.items} item{o.items === 1 ? '' : 's'}</td>
                        <td className="px-4 py-4"><span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', FO_PILL(o.status))}>{customerLabel(o.status, o.sandbox)}</span></td>
                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">{url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-indigo-600 hover:underline">{o.tracking_number}<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a> : o.tracking_number ?? '—'}</td>
                        <td className="px-4 py-4 text-right"><Link href={href} className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:border-cyan-300 hover:text-cyan-700">View</Link></td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
          <p>{rows.length ? `Showing ${(at - 1) * PER + 1}–${(at - 1) * PER + rows.length} of ${matching}` : 'Showing 0 orders'}</p>
          <div className="flex items-center gap-2">
            <button type="button" disabled={at <= 1} onClick={() => go({ page: at - 1 })} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
            <span>Page {at} of {pages}</span>
            <button type="button" disabled={at >= pages} onClick={() => go({ page: at + 1 })} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
