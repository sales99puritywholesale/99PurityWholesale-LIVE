'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Copy, Eye, MoreHorizontal, Package, RotateCcw, Search, Truck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { initials, tone } from './avatar';
import { CountUp, Reveal } from './motion';

export type FoRow = { id: string; order_number: string; external_ref: string; status: string; sandbox: boolean; organization_name: string; organization_code: string; created_at: string; units: number; open_exceptions: number };
export type FoView = 'queue' | 'all' | 'accept' | 'pick' | 'pack' | 'exceptions' | (string & {});

const PAGE = 10;
const QUEUE = ['pending', 'queued', 'allocated', 'picked', 'packed', 'ready'];
const GROUPS: Record<string, (r: FoRow) => boolean> = {
  all: () => true,
  queue: (r) => !r.sandbox && QUEUE.includes(r.status),
  accept: (r) => !r.sandbox && r.status === 'pending',
  pick: (r) => !r.sandbox && (r.status === 'queued' || r.status === 'allocated'),
  pack: (r) => !r.sandbox && (r.status === 'picked' || r.status === 'packed' || r.status === 'ready'),
  exceptions: (r) => r.open_exceptions > 0,
};
const CLS: Record<string, string> = { pending: 'bg-sky-100 text-sky-700', queued: 'bg-violet-100 text-violet-700', allocated: 'bg-violet-100 text-violet-700', picked: 'bg-amber-100 text-amber-700', packed: 'bg-amber-100 text-amber-700', ready: 'bg-teal-100 text-teal-700', shipped: 'bg-indigo-100 text-indigo-700', delivered: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-rose-100 text-rose-700' };
const when = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: false, timeZone: 'UTC' });
const ctl = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100';
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly { id: string; label: string }[] }) {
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

function Kpi({ label, value, hint, Icon, grad, icon, active, onClick }: { label: string; value: number; hint: string; Icon: typeof Package; grad: string; icon: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={cn('h-full w-full rounded-2xl border bg-gradient-to-br to-white p-5 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]', grad, active ? 'border-cyan-400 ring-4 ring-cyan-100' : 'border-white')}>
      <span className="flex items-center gap-3"><span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-5 w-5" /></span><span className="text-sm font-medium text-slate-700">{label}</span></span>
      <span className="mt-4 block font-portal-heading text-[32px] font-extrabold leading-none tracking-tight text-slate-900"><CountUp value={value} kind="int" /></span>
      <span className="mt-2 block text-sm text-slate-500">{hint}</span>
    </button>
  );
}

/** Warehouse queue: stat cards that filter the table, search, status and organization filters and a paged table. All figures come from the database. */
export function FoBoard({ rows, labels, initial, capped }: { rows: readonly FoRow[]; labels: Readonly<Record<string, string>>; initial: FoView; capped: boolean }) {
  const reduce = useReducedMotion();
  const [view, setView] = useState<FoView>(initial);
  const [q, setQ] = useState('');
  const [org, setOrg] = useState('all');
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);

  const n = (g: string) => rows.filter(GROUPS[g]!).length;
  const orgs = useMemo(() => [...new Map(rows.map((r) => [r.organization_code, r.organization_name])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [rows]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const group = GROUPS[view] ?? ((r: FoRow) => r.status === view);
    return rows.filter((r) => group(r) && (org === 'all' || r.organization_code === org)
      && (!needle || [r.order_number, r.external_ref, r.organization_name, r.organization_code].some((v) => v.toLowerCase().includes(needle))));
  }, [rows, view, org, q]);
  useEffect(() => setPage(1), [view, org, q]);
  useEffect(() => setView(initial), [initial]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * PAGE, cur * PAGE);
  const toggle = (v: string) => setView(view === v ? 'all' : v);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Reveal delay={0.03}><Kpi label="Order Queue" value={n('queue')} hint="Orders to fulfill" Icon={ClipboardList} grad="from-sky-50" icon="bg-sky-100 text-sky-600" active={view === 'queue'} onClick={() => toggle('queue')} /></Reveal>
        <Reveal delay={0.07}><Kpi label="To Accept" value={n('accept')} hint="Awaiting acceptance" Icon={CheckCircle2} grad="from-violet-50" icon="bg-violet-100 text-violet-600" active={view === 'accept'} onClick={() => toggle('accept')} /></Reveal>
        <Reveal delay={0.11}><Kpi label="To Allocate / Pick" value={n('pick')} hint="Queued or allocated" Icon={Package} grad="from-orange-50" icon="bg-orange-100 text-orange-500" active={view === 'pick'} onClick={() => toggle('pick')} /></Reveal>
        <Reveal delay={0.15}><Kpi label="To Pack / Ship" value={n('pack')} hint="Picked, packed or ready" Icon={Truck} grad="from-emerald-50" icon="bg-emerald-100 text-emerald-600" active={view === 'pack'} onClick={() => toggle('pack')} /></Reveal>
        <Reveal delay={0.19}><Kpi label="Open Exceptions" value={n('exceptions')} hint="Orders with issues" Icon={AlertTriangle} grad="from-rose-50" icon="bg-rose-100 text-rose-500" active={view === 'exceptions'} onClick={() => toggle('exceptions')} /></Reveal>
      </div>

      <Reveal delay={0.1}>
        <section className={panel}>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search fulfillment orders</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by order #, reference, or organization..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <Select label="Status" value={view} onChange={setView} options={[{ id: 'all', label: 'All' }, { id: 'queue', label: 'Order Queue' }, { id: 'accept', label: 'To Accept' }, { id: 'pick', label: 'To Allocate / Pick' }, { id: 'pack', label: 'To Pack / Ship' }, { id: 'exceptions', label: 'Exceptions' }, ...Object.entries(labels).map(([id, label]) => ({ id, label }))]} />
            <Select label="Organization" value={org} onChange={setOrg} options={[{ id: 'all', label: 'All' }, ...orgs.map(([id, name]) => ({ id, label: `${name} (${id})` }))]} />
            <button type="button" onClick={() => { setView('all'); setOrg('all'); setQ(''); }} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow"><RotateCcw aria-hidden="true" className="h-4 w-4" />Reset</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <caption className="sr-only">Fulfillment orders</caption>
              <thead>
                <tr className="border-y border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Order #</th><th scope="col" className="px-3 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Reference</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">Units</th><th scope="col" className="px-3 py-3 font-semibold">Status</th><th scope="col" className="px-3 py-3 font-semibold">Received</th><th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {slice.map((r, i) => (
                    <motion.tr key={r.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40">
                      <td className="px-6 py-3.5"><Link href={`/hq-x7k4/fulfillment/orders/${r.id}`} className="text-sm font-semibold tracking-tight text-indigo-600 hover:underline">{r.order_number}</Link></td>
                      <td className="px-3 py-3.5"><span className="flex items-center gap-3"><span aria-hidden="true" className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold', tone(r.organization_name))}>{initials(r.organization_name)}</span><span><span className="block text-sm font-medium text-slate-900">{r.organization_name}</span><span className="block text-xs text-slate-500">({r.organization_code})</span></span></span></td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{r.external_ref}</td>
                      <td className="px-3 py-3.5 text-right text-sm tabular-nums text-slate-900">{r.units.toLocaleString('en-US')}</td>
                      <td className="px-3 py-3.5">
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', CLS[r.status] ?? 'bg-slate-100 text-slate-700')}>{r.status === 'pending' && !r.sandbox ? 'To Accept' : labels[r.status] ?? r.status}</span>
                          {r.sandbox && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">Sandbox</span>}
                          {r.open_exceptions > 0 && <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">Exception</span>}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{when(r.created_at)}</td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/hq-x7k4/fulfillment/orders/${r.id}`} prefetch={false} aria-label={`Open ${r.order_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow"><Eye aria-hidden="true" className="h-4 w-4" /></Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${r.order_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/fulfillment/orders/${r.id}`}><Eye aria-hidden="true" />Open order</Link></DropdownMenuItem>
                              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); void navigator.clipboard?.writeText(r.order_number).then(() => { setCopied(r.id); setTimeout(() => setCopied(null), 1600); }).catch(() => undefined); }}>{copied === r.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === r.id ? 'Copied' : 'Copy order number'}</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{rows.length === 0 ? 'No orders yet. Orders sent through the API appear here.' : 'No orders match these filters.'}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 orders' : `Showing ${(cur - 1) * PAGE + 1}–${Math.min(cur * PAGE, list.length)} of ${list.length} order${list.length === 1 ? '' : 's'}`}{capped ? ' (from the 200 most recent)' : ''}</p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, cur - 3), Math.max(0, cur - 3) + 5).map((p) => (
                  <button key={p} type="button" onClick={() => setPage(p)} aria-current={p === cur ? 'page' : undefined} className={cn('h-9 w-9 rounded-lg border text-sm font-medium transition-all', p === cur ? 'border-cyan-500 bg-cyan-500 text-white shadow-[0_6px_16px_rgba(6,182,212,0.35)]' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>{p}</button>
                ))}
                <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
