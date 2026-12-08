'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Building2, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock3, Copy, Download, Eye, Layers, MoreHorizontal, PlayCircle, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CountUp, Reveal } from './motion';

export type OnboardingRow = { organization_id: string; organization_name: string; organization_code: string; started: boolean; status: 'in_progress' | 'live'; approved: number; submitted_steps: readonly number[] };
type StatusF = 'all' | 'live' | 'setup';
type ProgF = 'all' | 'none' | 'progress' | 'review' | 'done';

const PAGE = 15;
const ctl = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100';
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

function Select<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: readonly { id: T; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.id === value) ?? options[0]!;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><button type="button" className={ctl}><span className="text-slate-500">{label}:</span><span className="font-medium text-slate-900">{cur.label}</span><ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1.5">
        {options.map((o) => <button key={o.id} type="button" onClick={() => { onChange(o.id); setOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', value === o.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{o.label}{value === o.id && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
      </PopoverContent>
    </Popover>
  );
}

function Kpi({ label, value, Icon, grad, icon }: { label: string; value: number; Icon: typeof Layers; grad: string; icon: string }) {
  return (
    <div className={cn('flex h-full items-center gap-4 rounded-2xl border border-white bg-gradient-to-br to-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]', grad)}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-6 w-6" /></span>
      <div><p className="font-portal-heading text-[32px] font-extrabold leading-none tracking-tight text-slate-900"><CountUp value={value} kind="int" /></p><p className="mt-1 text-sm text-slate-600">{label}</p></div>
    </div>
  );
}

/** Onboarding list of Fulfillment: stat cards, search, status and progress filters, export and a paged table with a progress bar per organization. All figures come from the database. */
export function OnboardingBoard({ rows, stepCount }: { rows: readonly OnboardingRow[]; stepCount: number }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<StatusF>('all');
  const [prog, setProg] = useState<ProgF>('all');
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);

  const kpi = useMemo(() => ({ total: rows.length, setup: rows.filter((r) => r.status !== 'live').length, live: rows.filter((r) => r.status === 'live').length, review: rows.filter((r) => r.submitted_steps.length > 0).length }), [rows]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => (status === 'all' || (status === 'live' ? r.status === 'live' : r.status !== 'live'))
      && (prog === 'all' || (prog === 'none' ? !r.started : prog === 'progress' ? r.started && r.approved < stepCount : prog === 'review' ? r.submitted_steps.length > 0 : r.approved >= stepCount))
      && (!needle || r.organization_name.toLowerCase().includes(needle) || r.organization_code.toLowerCase().includes(needle)));
  }, [rows, q, status, prog, stepCount]);
  useEffect(() => setPage(1), [q, status, prog]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * PAGE, cur * PAGE);

  const exportCsv = () => {
    const esc = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
    const body = list.map((r) => [r.organization_name, r.organization_code, r.started ? `${r.approved} of ${stepCount} steps` : 'Not started', r.submitted_steps.join(' '), r.status === 'live' ? 'Live' : 'In setup'].map(esc).join(','));
    const url = URL.createObjectURL(new Blob([[['Organization', 'Code', 'Progress', 'Steps waiting for review', 'Status'].map(esc).join(','), ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `fulfillment-onboarding-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0.04}><Kpi label="Total Organizations" value={kpi.total} Icon={Layers} grad="from-sky-50" icon="bg-sky-100 text-sky-600" /></Reveal>
        <Reveal delay={0.09}><Kpi label="In Setup" value={kpi.setup} Icon={PlayCircle} grad="from-violet-50" icon="bg-violet-100 text-violet-600" /></Reveal>
        <Reveal delay={0.14}><Kpi label="Live for Fulfillment" value={kpi.live} Icon={CheckCircle2} grad="from-emerald-50" icon="bg-emerald-100 text-emerald-600" /></Reveal>
        <Reveal delay={0.19}><Kpi label="Waiting for Review" value={kpi.review} Icon={Clock3} grad="from-orange-50" icon="bg-orange-100 text-orange-500" /></Reveal>
      </div>

      <Reveal delay={0.1}>
        <section className={panel}>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search organizations</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search organization or ID..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <Select label="Status" value={status} onChange={setStatus} options={[{ id: 'all', label: 'All' }, { id: 'setup', label: 'In Setup' }, { id: 'live', label: 'Live' }]} />
            <Select label="Progress" value={prog} onChange={setProg} options={[{ id: 'all', label: 'All' }, { id: 'none', label: 'Not started' }, { id: 'progress', label: 'In progress' }, { id: 'review', label: 'Waiting for review' }, { id: 'done', label: 'All steps approved' }]} />
            <button type="button" onClick={exportCsv} disabled={list.length === 0} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export</button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <caption className="sr-only">Fulfillment onboarding</caption>
              <thead>
                <tr className="border-y border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Progress</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Waiting for Review</th><th scope="col" className="px-3 py-3 font-semibold">Status</th><th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {slice.map((r, i) => {
                    const pct = Math.min(100, Math.round((r.approved / stepCount) * 100));
                    return (
                      <motion.tr key={r.organization_id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.025 }} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40">
                        <td className="px-6 py-3"><Link href={`/hq-x7k4/fulfillment/${r.organization_id}`} className="block"><span className="block text-sm font-semibold text-slate-900">{r.organization_name}</span><span className="block text-xs text-slate-500">{r.organization_code}</span></Link></td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-2.5 w-36 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={stepCount} aria-valuenow={r.approved} aria-label={`${r.approved} of ${stepCount} steps approved`}>
                              <motion.div className={cn('h-full rounded-full', pct >= 100 ? 'bg-emerald-500' : 'bg-cyan-500')} initial={reduce ? false : { width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, delay: 0.1 + i * 0.03, ease: [0.16, 1, 0.3, 1] }} />
                            </div>
                            <span className="whitespace-nowrap text-sm text-slate-700">{r.started ? `${r.approved} of ${stepCount} steps` : 'Not started'}</span>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-sm">{r.submitted_steps.length > 0 ? <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">Step{r.submitted_steps.length === 1 ? '' : 's'} {r.submitted_steps.join(', ')}</span> : <span className="text-slate-300">—</span>}</td>
                        <td className="px-3 py-3"><span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', r.status === 'live' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700')}><span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', r.status === 'live' ? 'bg-emerald-500' : 'bg-sky-500')} />{r.status === 'live' ? 'Live' : 'In Setup'}</span></td>
                        <td className="px-6 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/hq-x7k4/fulfillment/${r.organization_id}`} prefetch={false} aria-label={`Open fulfillment setup of ${r.organization_name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow"><Eye aria-hidden="true" className="h-4 w-4" /></Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${r.organization_name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-56">
                                <DropdownMenuItem asChild><Link href={`/hq-x7k4/fulfillment/${r.organization_id}`}><Eye aria-hidden="true" />Open fulfillment setup</Link></DropdownMenuItem>
                                <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.organization_id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); void navigator.clipboard?.writeText(r.organization_code).then(() => { setCopied(r.organization_id); setTimeout(() => setCopied(null), 1600); }).catch(() => undefined); }}>
                                  {copied === r.organization_id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === r.organization_id ? 'Copied' : 'Copy organization code'}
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
            {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{rows.length === 0 ? 'No active organizations yet.' : 'No organizations match these filters.'}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 organizations' : `Showing ${(cur - 1) * PAGE + 1}–${Math.min(cur * PAGE, list.length)} of ${list.length} organization${list.length === 1 ? '' : 's'}`}</p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, n) => n + 1).slice(Math.max(0, cur - 3), Math.max(0, cur - 3) + 5).map((p) => (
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
