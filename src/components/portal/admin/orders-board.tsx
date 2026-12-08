'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpDown, Building2, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock3, Copy, Download, Eye, MoreHorizontal, Package, Search, ShoppingCart, Truck, Wallet, XCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useTransition, type ReactNode } from 'react';
import { exportOrdersCsvAction } from '@/app/(portal)/hq-x7k4/orders-export-actions';
import type { OrdersQuery } from '@/lib/portal/admin-ops/orders-query';
import { cn } from '@/lib/portal/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { initials, tone } from './avatar';
import { AgingDonut } from './charts';
import { DateRangeControls } from './date-range';
import { CountUp, Reveal } from './motion';
import { OrderChart } from './orders-chart';

export type OrderRow = {
  order_id: string; order_number: string; status: string; total_cents: number; created_at: string;
  organization_id: string; organization_name: string; organization_code: string; items: number; fulfillment: 'in_progress' | 'live' | null;
};
export type OrdersView = {
  rows: readonly OrderRow[]; total: number; valueCents: number; prevTotal: number; prevValueCents: number; byStatus: Readonly<Record<string, number>>;
  series: readonly { day: string; orders: number; value_cents: number }[]; limited: boolean;
  matched: number; page: number; size: number; orgs: readonly { id: string; name: string; code: string }[];
};

type Group = 'all' | 'placed' | 'processing' | 'delivered' | 'cancelled';
const IN_PROCESSING = ['confirmed', 'processing', 'shipped'] as const;
const STATUS: Record<string, { label: string; cls: string }> = {
  placed: { label: 'Waiting Confirmation', cls: 'bg-amber-100 text-amber-700' }, confirmed: { label: 'Confirmed', cls: 'bg-sky-100 text-sky-700' }, processing: { label: 'In Processing', cls: 'bg-blue-100 text-blue-700' },
  shipped: { label: 'Shipped', cls: 'bg-indigo-100 text-indigo-700' }, delivered: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700' }, cancelled: { label: 'Cancelled', cls: 'bg-rose-100 text-rose-700' },
};
type SortKey = 'newest' | 'oldest' | 'high' | 'low';
const SORTS: readonly { id: SortKey; label: string }[] = [{ id: 'newest', label: 'Newest First' }, { id: 'oldest', label: 'Oldest First' }, { id: 'high', label: 'Highest Total' }, { id: 'low', label: 'Lowest Total' }];
const usd = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const when = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
const ctl = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100';
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

function Select<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: readonly { id: T; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.id === value) ?? options[0]!;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><button type="button" className={ctl}><span className="text-slate-500">{label}:</span><span className="max-w-[10rem] truncate font-medium text-slate-900">{cur.label}</span><ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
      <PopoverContent align="start" className="max-h-72 w-56 overflow-auto p-1.5">
        {options.map((o) => <button key={o.id} type="button" onClick={() => { onChange(o.id); setOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', value === o.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{o.label}{value === o.id && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
      </PopoverContent>
    </Popover>
  );
}

function Delta({ now, before }: { now: number; before: number }) {
  if (before === 0) return <span className="text-slate-500">{now === 0 ? 'No change' : 'New in this period'}</span>;
  const p = Math.round(((now - before) / before) * 1000) / 10;
  return <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold', p >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700')}>{p >= 0 ? '↗ +' : '↘ '}{p}%</span>;
}

function Kpi({ label, Icon, grad, icon, children, hint }: { label: string; Icon: typeof ShoppingCart; grad: string; icon: string; children: ReactNode; hint: ReactNode }) {
  return (
    <div className={cn('h-full rounded-2xl border border-white bg-gradient-to-br to-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]', grad)}>
      <div className="flex items-center gap-3"><span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-5 w-5" /></span><p className="text-sm font-medium text-slate-700">{label}</p></div>
      <p className="mt-4 font-portal-heading text-[30px] font-extrabold leading-none tracking-tight text-slate-900">{children}</p>
      <p className="mt-3 text-sm">{hint}</p>
    </div>
  );
}

/** Orders screen: stat cards (with the change against the period before), orders-per-day chart, status donut, status tabs, filters, sort and a paged table. All figures come from the database for the chosen date range. */
export function OrdersBoard({ view, query, range, today }: { view: OrdersView; query: OrdersQuery; range: { from: string; to: string }; today: string }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(query.q);
  const [sortOpen, setSortOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const tab = query.group as Group;
  const sort = query.sort as SortKey;

  // The filters live in the address, so the server returns exactly one page. Changing any filter goes back to page 1.
  const go = (patch: Partial<Record<'tab' | 'status' | 'org' | 'ful' | 'sort' | 'q' | 'page', string>>) => {
    const p = new URLSearchParams({ from: range.from, to: range.to });
    const next = { tab: query.group, status: query.status, org: query.org, ful: query.ful, sort: query.sort, q: query.q, page: String(query.page), ...patch };
    if (!('page' in patch)) next.page = '1';
    for (const [k, v] of Object.entries(next)) if (v && !((k === 'tab' || k === 'ful') && v === 'all') && !(k === 'sort' && v === 'newest') && !(k === 'page' && v === '1')) p.set(k, v);
    start(() => router.push(`${pathname}?${p.toString()}`, { scroll: false }));
  };
  // Search: wait for a short pause in typing, then ask the server.
  useEffect(() => {
    if (q.trim() === query.q) return;
    const t = setTimeout(() => go({ q: q.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const n = (...s: readonly string[]) => s.reduce((a, k) => a + (view.byStatus[k] ?? 0), 0);
  const counts: Record<Group, number> = { all: view.total, placed: n('placed'), processing: n(...IN_PROCESSING), delivered: n('delivered'), cancelled: n('cancelled') };
  const pages = Math.max(1, Math.ceil(view.matched / view.size));
  const cur = Math.min(view.page, pages);
  const slice = view.rows;

  const exportCsv = async () => {
    setExporting(true); setExportMsg(null);
    try {
      const r = await exportOrdersCsvAction({ from: range.from, to: range.to, tab: query.group, status: query.status, org: query.org, ful: query.ful, sort: query.sort, q: query.q });
      if (!r.ok) { setExportMsg('Export failed. Please try again.'); return; }
      const url = URL.createObjectURL(new Blob([r.csv], { type: 'text/csv;charset=utf-8' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: r.name });
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      setExportMsg(r.capped ? `Exported the first ${r.count.toLocaleString('en-US')} orders. Narrow the filters to export the rest.` : `Exported ${r.count.toLocaleString('en-US')} order${r.count === 1 ? '' : 's'}.`);
    } catch { setExportMsg('Export failed. Please try again.'); } finally { setExporting(false); }
  };

  const tabs: readonly { id: Group; label: string }[] = [{ id: 'all', label: 'All Orders' }, { id: 'placed', label: 'Waiting for Confirmation' }, { id: 'processing', label: 'In Processing' }, { id: 'delivered', label: 'Completed' }, { id: 'cancelled', label: 'Cancelled' }];
  const slices = [
    { label: 'Completed', cents: counts.delivered, color: '#22c55e' }, { label: 'In Processing', cents: counts.processing, color: '#3b82f6' },
    { label: 'Waiting Confirmation', cents: counts.placed, color: '#f59e0b' }, { label: 'Cancelled', cents: counts.cancelled, color: '#8b5cf6' },
  ];
  const vs = <span className="text-slate-500">vs. previous period</span>;

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Orders</h1>
            <p className="text-[15px] text-slate-500">Manage and monitor wholesale orders.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DateRangeControls from={range.from} to={range.to} today={today} />
            <button type="button" onClick={() => void exportCsv()} disabled={exporting || view.matched === 0} className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,182,212,0.45)] disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />{exporting ? 'Exporting…' : 'Export'}</button>
          </div>
        </div>
      </Reveal>

      {exportMsg && <p role="status" className="rounded-xl bg-cyan-50 px-4 py-2.5 text-sm text-cyan-800">{exportMsg}</p>}
      {view.limited && <p role="status" className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm text-amber-800">Showing only the most recent 100 orders. Item counts and fulfillment appear once the latest database update (20261207000700) is applied.</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Reveal delay={0.04}><Kpi label="Total Orders" Icon={ShoppingCart} grad="from-sky-50" icon="bg-sky-100 text-sky-600" hint={<><Delta now={view.total} before={view.prevTotal} /> {vs}</>}><CountUp value={view.total} kind="int" /></Kpi></Reveal>
        <Reveal delay={0.09}><Kpi label="Order Value" Icon={Wallet} grad="from-violet-50" icon="bg-violet-100 text-violet-600" hint={<><Delta now={view.valueCents} before={view.prevValueCents} /> {vs}</>}><CountUp value={view.valueCents} kind="money" /></Kpi></Reveal>
        <Reveal delay={0.14}><Kpi label="Waiting for Confirmation" Icon={Clock3} grad="from-orange-50" icon="bg-orange-100 text-orange-500" hint={<span className="text-slate-500">{counts.placed ? 'Need a decision' : 'Nothing waiting'}</span>}><CountUp value={counts.placed} kind="int" /></Kpi></Reveal>
        <Reveal delay={0.19}><Kpi label="In Processing" Icon={Package} grad="from-emerald-50" icon="bg-emerald-100 text-emerald-600" hint={<span className="text-slate-500">Confirmed, processing or shipped</span>}><CountUp value={counts.processing} kind="int" /></Kpi></Reveal>
        <Reveal delay={0.24}><Kpi label="Completed" Icon={CheckCircle2} grad="from-indigo-50" icon="bg-indigo-100 text-indigo-600" hint={<span className="text-slate-500">Delivered</span>}><CountUp value={counts.delivered} kind="int" /></Kpi></Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <Reveal delay={0.08}>
          <section className={cn(panel, 'h-full p-5')}>
            <h2 className="mb-3 font-portal-heading text-lg font-bold text-slate-900">Order Activity</h2>
            <OrderChart points={view.series} />
          </section>
        </Reveal>
        <Reveal delay={0.14}>
          <section className={cn(panel, 'h-full p-5')}>
            <h2 className="mb-3 font-portal-heading text-lg font-bold text-slate-900">Orders by Status</h2>
            <div className="flex flex-wrap items-center gap-5">
              <AgingDonut slices={slices} centre={String(view.total)} caption="Total Orders" />
              <ul className="min-w-[10rem] flex-1 space-y-2.5 text-sm">
                {slices.map((s) => (
                  <li key={s.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-slate-700"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />{s.label}</span>
                    <span className="tabular-nums text-slate-900">{s.cents}<span className="ml-3 text-slate-400">{view.total ? Math.round((s.cents / view.total) * 100) : 0}%</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </Reveal>
      </div>

      <Reveal delay={0.12}>
        <section className={cn(panel, pending && 'opacity-70 transition-opacity')} aria-busy={pending}>
          <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-x-2 border-b border-slate-100 px-4 pt-3">
            {tabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => go({ tab: t.id })} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', tab === t.id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
                {t.label}<span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', tab === t.id ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-600')}>{counts[t.id]}</span>
                {tab === t.id && <motion.span layoutId={reduce ? undefined : 'order-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 p-4">
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search orders</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order number or organization..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <Select label="Organization" value={query.org || 'all'} onChange={(v) => go({ org: v === 'all' ? '' : v })} options={[{ id: 'all', label: 'All' }, ...view.orgs.map((o) => ({ id: o.id, label: `${o.name} (${o.code})` }))]} />
            <Select label="Status" value={query.status || 'all'} onChange={(v) => go({ status: v === 'all' ? '' : v })} options={[{ id: 'all', label: 'All' }, ...Object.entries(STATUS).map(([id, s]) => ({ id, label: s.label }))]} />
            {!view.limited && <Select label="Fulfillment" value={query.ful as 'all' | 'live' | 'setup' | 'none'} onChange={(v) => go({ ful: v })} options={[{ id: 'all', label: 'All' }, { id: 'live', label: 'Live' }, { id: 'setup', label: 'In setup' }, { id: 'none', label: 'Not started' }]} />}
            <Popover open={sortOpen} onOpenChange={setSortOpen}>
              <PopoverTrigger asChild><button type="button" className={ctl}><ArrowUpDown aria-hidden="true" className="h-4 w-4 text-slate-500" />{SORTS.find((s) => s.id === sort)!.label}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-1.5">
                {SORTS.map((s) => <button key={s.id} type="button" onClick={() => { go({ sort: s.id }); setSortOpen(false); }} className={cn('block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', sort === s.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{s.label}</button>)}
              </PopoverContent>
            </Popover>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <caption className="sr-only">Orders</caption>
              <thead>
                <tr className="border-y border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Order #</th><th scope="col" className="px-3 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Order Date</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Items</th><th scope="col" className="px-3 py-3 text-right font-semibold">Total</th><th scope="col" className="px-3 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Fulfillment</th><th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {slice.map((r, i) => {
                    const st = STATUS[r.status] ?? { label: r.status, cls: 'bg-slate-100 text-slate-700' };
                    const StIcon = r.status === 'cancelled' ? XCircle : r.status === 'delivered' ? CheckCircle2 : r.status === 'shipped' ? Truck : Clock3;
                    return (
                      <motion.tr key={r.order_id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40">
                        <td className="px-6 py-3.5"><Link href={`/hq-x7k4/orders/${r.order_id}`} className="text-sm font-semibold tracking-tight text-indigo-600 hover:underline">{r.order_number}</Link></td>
                        <td className="px-3 py-3.5">
                          <Link href={`/hq-x7k4/organizations/${r.organization_id}`} className="flex items-center gap-3">
                            <span aria-hidden="true" className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold', tone(r.organization_name))}>{initials(r.organization_name)}</span>
                            <span><span className="block text-sm font-medium text-slate-900">{r.organization_name}</span><span className="block text-xs text-slate-500">({r.organization_code})</span></span>
                          </Link>
                        </td>
                        <td className="px-3 py-3.5 text-sm text-slate-700">{when(r.created_at)}</td>
                        <td className="px-3 py-3.5 text-sm text-slate-700">{view.limited ? '—' : `${r.items} item${r.items === 1 ? '' : 's'}`}</td>
                        <td className="px-3 py-3.5 text-right text-sm font-semibold tabular-nums text-slate-900">{usd(r.total_cents)}</td>
                        <td className="px-3 py-3.5"><span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', st.cls)}><StIcon aria-hidden="true" className="h-3.5 w-3.5" />{st.label}</span></td>
                        <td className="px-3 py-3.5">{r.fulfillment === 'live' ? <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">● Live</span> : r.fulfillment === 'in_progress' ? <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">In Setup</span> : <span className="text-slate-300">—</span>}</td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/hq-x7k4/orders/${r.order_id}`} prefetch={false} aria-label={`View order ${r.order_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow"><Eye aria-hidden="true" className="h-4 w-4" /></Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${r.order_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem asChild><Link href={`/hq-x7k4/orders/${r.order_id}`}><Eye aria-hidden="true" />View order</Link></DropdownMenuItem>
                                <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.organization_id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); void navigator.clipboard?.writeText(r.order_number).then(() => { setCopied(r.order_id); setTimeout(() => setCopied(null), 1600); }).catch(() => undefined); }}>
                                  {copied === r.order_id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === r.order_id ? 'Copied' : 'Copy order number'}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
            {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{view.total === 0 ? 'No orders in this date range.' : 'No orders match these filters.'}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{view.matched === 0 ? 'Showing 0 orders' : `Showing ${(cur - 1) * view.size + 1}–${Math.min(cur * view.size, view.matched)} of ${view.matched.toLocaleString('en-US')} order${view.matched === 1 ? '' : 's'}`}</p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => go({ page: String(cur - 1) })} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, cur - 3), Math.max(0, cur - 3) + 5).map((p) => (
                  <button key={p} type="button" onClick={() => go({ page: String(p) })} aria-current={p === cur ? 'page' : undefined} className={cn('h-9 w-9 rounded-lg border text-sm font-medium transition-all', p === cur ? 'border-cyan-500 bg-cyan-500 text-white shadow-[0_6px_16px_rgba(6,182,212,0.35)]' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>{p}</button>
                ))}
                <button type="button" onClick={() => go({ page: String(cur + 1) })} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
