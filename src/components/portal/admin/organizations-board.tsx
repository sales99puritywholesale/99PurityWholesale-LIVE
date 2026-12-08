'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpDown, Building2, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleOff, Download, Eye, Layers, MoreHorizontal, PauseCircle, Plus, Search, Truck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ORG_STATUS_LABELS, termsLabel } from '@/lib/portal/admin-ops/model';
import { createOrganizationAction } from '@/app/(portal)/hq-x7k4/ops-actions';
import { formatCents } from '@/lib/portal/billing/invoices';
import { cn } from '@/lib/portal/utils';
import { initials, tone } from './avatar';
import { CountUp, Reveal } from './motion';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

export type OrgRow = { id: string; name: string; code: string; status: 'active' | 'suspended' | 'closed'; payment_terms: string; created_at: string; members: number; onboarding: string | null; outstanding_cents: number | null };
type SortKey = 'newest' | 'oldest' | 'name' | 'balance';
type Fulfil = 'all' | 'live' | 'setup' | 'none';

const PAGE = 8;
const PILL = { active: 'bg-emerald-100 text-emerald-700', suspended: 'bg-amber-100 text-amber-700', closed: 'bg-slate-200 text-slate-600' } as const;
const SORTS: readonly { id: SortKey; label: string }[] = [{ id: 'newest', label: 'Created (Newest)' }, { id: 'oldest', label: 'Created (Oldest)' }, { id: 'name', label: 'Name A to Z' }, { id: 'balance', label: 'Outstanding (High)' }];
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const fulfil = (o: string | null): Fulfil => (o === 'live' ? 'live' : o ? 'setup' : 'none');
const termKind = (t: string) => (t === 'prepay' ? 'prepay' : 'net');

function Kpi({ label, value, hint, Icon, grad, icon }: { label: string; value: number; hint: string; Icon: typeof Layers; grad: string; icon: string }) {
  return (
    <div className={cn('h-full rounded-2xl border border-white bg-gradient-to-br to-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]', grad)}>
      <div className="flex items-center gap-3"><span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-5 w-5" /></span><p className="text-sm font-medium text-slate-700">{label}</p></div>
      <p className="mt-4 font-portal-heading text-[34px] font-extrabold leading-none tracking-tight text-slate-900"><CountUp value={value} kind="int" /></p>
      <p className="mt-3 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

function Select<T extends string>({ label, value, onChange, options, wide }: { label: string; value: T; onChange: (v: T) => void; options: readonly { id: T; label: string }[]; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.id === value)!;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100">
          <span className="text-slate-500">{label}:</span> <span className="font-medium text-slate-900">{cur.label}</span><ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className={cn('p-1.5', wide ? 'w-56' : 'w-48')}>
        {options.map((o) => <button key={o.id} type="button" onClick={() => { onChange(o.id); setOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', value === o.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{o.label}{value === o.id && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
      </PopoverContent>
    </Popover>
  );
}

/** Organizations screen: stat cards, search, status / fulfillment / terms filters, sort, a paged table with a quick menu per row, and a "New Organization" dialog. */
export function OrganizationsBoard({ rows, canSeeFinance, canCreate }: { rows: readonly OrgRow[]; canSeeFinance: boolean; canCreate: boolean }) {
  const reduce = useReducedMotion();
  const sp = useSearchParams();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | OrgRow['status']>('all');
  const [ful, setFul] = useState<Fulfil>('all');
  const [terms, setTerms] = useState<'all' | 'prepay' | 'net'>('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [page, setPage] = useState(1);
  const [newOpen, setNewOpen] = useState(false);

  const flag = `${sp?.get('ok') ?? ''}${sp?.get('e') ?? ''}`;
  useEffect(() => { if (flag) setNewOpen(false); }, [flag]);

  const count = (s: OrgRow['status']) => rows.filter((r) => r.status === s).length;
  const live = rows.filter((r) => r.onboarding === 'live').length;

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = rows.filter((r) => (status === 'all' || r.status === status) && (ful === 'all' || fulfil(r.onboarding) === ful) && (terms === 'all' || termKind(r.payment_terms) === terms)
      && (!needle || r.name.toLowerCase().includes(needle) || r.code.toLowerCase().includes(needle)));
    out.sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'oldest' ? a.created_at.localeCompare(b.created_at) : sort === 'balance' ? (b.outstanding_cents ?? 0) - (a.outstanding_cents ?? 0) : b.created_at.localeCompare(a.created_at)));
    return out;
  }, [rows, q, status, ful, terms, sort]);
  useEffect(() => setPage(1), [q, status, ful, terms, sort]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * PAGE, cur * PAGE);

  const exportCsv = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const head = ['Name', 'Code', 'Status', 'Terms', 'Members', 'Fulfillment', ...(canSeeFinance ? ['Outstanding'] : []), 'Created'];
    const body = list.map((r) => [r.name, r.code, ORG_STATUS_LABELS[r.status], termsLabel(r.payment_terms), r.members, r.onboarding === 'live' ? 'Live' : r.onboarding ? 'In setup' : 'Not started', ...(canSeeFinance ? [formatCents(r.outstanding_cents ?? 0)] : []), r.created_at.slice(0, 10)].map(esc).join(','));
    const url = URL.createObjectURL(new Blob([[head.map(esc).join(','), ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `organizations-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Organizations</h1>
            <p className="text-[15px] text-slate-500">Customer organizations and terms.</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={exportCsv} disabled={list.length === 0} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export</button>
            {canCreate && <button type="button" onClick={() => setNewOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,182,212,0.45)]"><Plus aria-hidden="true" className="h-4 w-4" />New Organization</button>}
          </div>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Reveal delay={0.04}><Kpi label="Total Organizations" value={rows.length} hint="All customer organizations" Icon={Layers} grad="from-sky-50" icon="bg-sky-100 text-sky-600" /></Reveal>
        <Reveal delay={0.09}><Kpi label="Active" value={count('active')} hint="Can shop and order" Icon={CheckCircle2} grad="from-emerald-50" icon="bg-emerald-100 text-emerald-600" /></Reveal>
        <Reveal delay={0.14}><Kpi label="Live for Fulfillment" value={live} hint="Fulfillment is running" Icon={Truck} grad="from-cyan-50" icon="bg-cyan-100 text-cyan-600" /></Reveal>
        <Reveal delay={0.19}><Kpi label="Suspended" value={count('suspended')} hint="Blocked for now" Icon={PauseCircle} grad="from-amber-50" icon="bg-amber-100 text-amber-600" /></Reveal>
        <Reveal delay={0.24}><Kpi label="Closed" value={count('closed')} hint="Relationship ended" Icon={CircleOff} grad="from-rose-50" icon="bg-rose-100 text-rose-500" /></Reveal>
      </div>

      <Reveal delay={0.12}>
        <section className="rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]">
          <div className="flex flex-wrap items-center gap-3 p-4">
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search organizations</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search organizations..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <Select label="Status" value={status} onChange={setStatus} options={[{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'suspended', label: 'Suspended' }, { id: 'closed', label: 'Closed' }]} />
            <Select label="Fulfillment" value={ful} onChange={setFul} options={[{ id: 'all', label: 'All' }, { id: 'live', label: 'Live' }, { id: 'setup', label: 'In setup' }, { id: 'none', label: 'Not started' }]} />
            <Select label="Payment Terms" value={terms} onChange={setTerms} options={[{ id: 'all', label: 'All' }, { id: 'prepay', label: 'Prepay' }, { id: 'net', label: 'Net days' }]} />
            <Select label="Sort" value={sort} onChange={setSort} options={SORTS} wide />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-y border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Organization</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Terms</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">Members</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Fulfillment</th>
                  {canSeeFinance && <th scope="col" className="px-3 py-3 text-right font-semibold">Outstanding</th>}
                  <th scope="col" className="px-3 py-3 font-semibold">Created</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {slice.map((r, i) => (
                    <motion.tr key={r.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }} className="border-b border-slate-100 last:border-0 transition-colors hover:bg-cyan-50/40">
                      <td className="px-6 py-3.5">
                        <Link href={`/hq-x7k4/organizations/${r.id}`} prefetch={false} className="group flex items-center gap-3">
                          <span aria-hidden="true" className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold', tone(r.name))}>{initials(r.name)}</span>
                          <span className="font-medium text-slate-900 group-hover:text-cyan-700">{r.name} <span className="font-normal text-slate-500">({r.code})</span></span>
                        </Link>
                      </td>
                      <td className="px-3 py-3.5"><span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', PILL[r.status])}><span className="h-1.5 w-1.5 rounded-full bg-current" />{ORG_STATUS_LABELS[r.status]}</span></td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{termsLabel(r.payment_terms)}</td>
                      <td className="px-3 py-3.5 text-right text-sm text-slate-700">{r.members}</td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{r.onboarding === 'live' ? <span className="font-medium text-emerald-700">Live</span> : r.onboarding ? <span className="text-amber-700">In setup</span> : <span className="text-slate-400">—</span>}</td>
                      {canSeeFinance && <td className={cn('px-3 py-3.5 text-right text-sm font-medium', (r.outstanding_cents ?? 0) > 0 ? 'text-slate-900' : 'text-slate-400')}>{formatCents(r.outstanding_cents ?? 0)}</td>}
                      <td className="px-3 py-3.5 text-sm text-slate-700">{r.created_at.slice(0, 10)}</td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/hq-x7k4/organizations/${r.id}`} prefetch={false} aria-label={`Open ${r.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow"><Eye aria-hidden="true" className="h-4 w-4" /></Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${r.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/pricing/${r.id}`}>Catalog &amp; pricing</Link></DropdownMenuItem>
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/fulfillment/${r.id}`}>Fulfillment setup</Link></DropdownMenuItem>
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.id}?tab=orders`}>Orders</Link></DropdownMenuItem>
                              {canSeeFinance && <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.id}?tab=invoices`}>Invoices</Link></DropdownMenuItem>}
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.id}?tab=audit`}>Audit log</Link></DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{rows.length === 0 ? 'No organizations yet. Approve an application or create one.' : 'No organizations match these filters.'}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 organizations' : `Showing ${(cur - 1) * PAGE + 1}–${Math.min(cur * PAGE, list.length)} of ${list.length} organization${list.length === 1 ? '' : 's'}`}</p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <button key={n} type="button" onClick={() => setPage(n)} aria-current={n === cur ? 'page' : undefined} className={cn('h-9 w-9 rounded-lg border text-sm font-medium transition-all', n === cur ? 'border-cyan-500 bg-cyan-500 text-white shadow-[0_6px_16px_rgba(6,182,212,0.35)]' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>{n}</button>)}
                <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        </section>
      </Reveal>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>New Organization</DialogTitle><DialogDescription>Creates an active organization on prepay terms. Creating one is recorded in the audit log.</DialogDescription></DialogHeader>
          <form action={createOrganizationAction} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-600">Name<input name="name" required maxLength={200} autoComplete="off" className={cn(input, 'mt-1.5 font-normal')} placeholder="Organization name" /></label>
            <label className="block text-xs font-semibold text-slate-600">Code <span className="font-normal text-slate-400">(letters, digits, dashes; 3 to 20)</span><input name="code" required minLength={3} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9\-]{2,19}" autoComplete="off" className={cn(input, 'mt-1.5 font-normal uppercase')} placeholder="ACME-001" /></label>
            <DialogFooter>
              <button type="button" onClick={() => setNewOpen(false)} className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">Cancel</button>
              <button type="submit" className="rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.35)] transition-all hover:-translate-y-0.5">Create organization</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
