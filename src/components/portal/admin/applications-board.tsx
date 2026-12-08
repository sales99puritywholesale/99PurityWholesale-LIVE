'use client';

import { DateField } from './date-range';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpDown, CalendarDays, Building2, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock3, Copy, Download, Eye, ExternalLink, FileText, Hourglass, MoreHorizontal, Plus, Search, Undo2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { BUSINESS_TYPES, BUSINESS_TYPE_LABELS, suggestOrgCode, type BusinessType } from '@/lib/portal/admin-ops/model';
import { parseIntake, PRIORITY_LABEL, PRIORITY_RANK, type Priority } from '@/lib/portal/admin-ops/intake';
import { createApplicationAction, reviewApplicationAction } from '@/app/(portal)/hq-x7k4/ops-actions';
import { cn } from '@/lib/portal/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CountUp, Reveal } from './motion';
import { Select } from '@/components/portal/ui/select';

export type AppRow = {
  id: string; company_name: string; status: 'new' | 'in_review' | 'approved' | 'rejected'; business_type: BusinessType | null; created_at: string; reviewed_at: string | null; review_note: string | null; organization_id: string | null;
  contact_name: string | null; contact_email: string | null; phone: string | null; website: string | null; message: string | null;
};
type Tab = 'all' | 'new' | 'in_review' | 'approved' | 'rejected';
type SortKey = 'newest' | 'oldest' | 'name' | 'volume';

const PAGE = 7;
const STATUS = {
  new: { label: 'Pending Review', cls: 'bg-sky-100 text-sky-700', Icon: Clock3 },
  in_review: { label: 'In Review', cls: 'bg-amber-100 text-amber-700', Icon: Hourglass },
  approved: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-700', Icon: CheckCircle2 },
  rejected: { label: 'Rejected', cls: 'bg-rose-100 text-rose-700', Icon: XCircle },
} as const;
const AVATAR = ['bg-sky-100 text-sky-700', 'bg-emerald-100 text-emerald-700', 'bg-orange-100 text-orange-600', 'bg-violet-100 text-violet-700', 'bg-rose-100 text-rose-600', 'bg-teal-100 text-teal-700'];
const SORTS: readonly { id: SortKey; label: string }[] = [{ id: 'newest', label: 'Newest first' }, { id: 'oldest', label: 'Oldest first' }, { id: 'name', label: 'Company A to Z' }, { id: 'volume', label: 'Highest volume first' }];
const PRI_CLS: Record<Priority, string> = { high: 'bg-rose-100 text-rose-700', medium: 'bg-amber-100 text-amber-700', standard: 'bg-slate-100 text-slate-600' };
const day = (iso: string) => iso.slice(0, 10);
const pretty = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';
const tone = (name: string) => AVATAR[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR.length]!;
const typeLabel = (t: BusinessType | null) => (t ? BUSINESS_TYPE_LABELS[t] : '—');
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';

function StatusPill({ status }: { status: AppRow['status'] }) {
  const s = STATUS[status];
  return <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', s.cls)}><s.Icon aria-hidden="true" className="h-3.5 w-3.5" />{s.label}</span>;
}

function Kpi({ label, value, hint, Icon, grad, icon }: { label: string; value: number; hint: string; Icon: typeof FileText; grad: string; icon: string }) {
  return (
    <div className={cn('h-full rounded-2xl border border-white bg-gradient-to-br to-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]', grad)}>
      <div className="flex items-center gap-3">
        <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-5 w-5" /></span>
        <p className="text-sm font-medium text-slate-700">{label}</p>
      </div>
      <p className="mt-4 font-portal-heading text-[34px] font-extrabold leading-none tracking-tight text-slate-900"><CountUp value={value} kind="int" /></p>
      <p className="mt-3 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

/** Applications screen: stat cards, status tabs, search, date and sort controls, a paged table, a review dialog and the "New Application" dialog. Everything shown is read from the database. */
export function ApplicationsBoard({ rows, canSeeContact, canReview }: { rows: readonly AppRow[]; canSeeContact: boolean; canReview: boolean }) {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [tab, setTab] = useState<Tab>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortKey>('newest');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [biz, setBiz] = useState<BusinessType | 'all'>('all');
  const [pri, setPri] = useState<Priority | 'all'>('all');
  const [priOpen, setPriOpen] = useState(false);
  const [bizOpen, setBizOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [sortOpen, setSortOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [view, setView] = useState<AppRow | null>(null);

  // An action ends with a redirect to this page (?ok= or ?e=): close any dialog so the result toast is what you see.
  const flag = `${sp?.get('ok') ?? ''}${sp?.get('e') ?? ''}`;
  useEffect(() => { if (flag) { setNewOpen(false); setView(null); } }, [flag]);

  const counts = useMemo(() => ({ all: rows.length, new: rows.filter((r) => r.status === 'new').length, in_review: rows.filter((r) => r.status === 'in_review').length, approved: rows.filter((r) => r.status === 'approved').length, rejected: rows.filter((r) => r.status === 'rejected').length }), [rows]);
  const recent = useMemo(() => rows.filter((r) => Date.now() - Date.parse(r.created_at) < 30 * 86_400_000).length, [rows]);

  const intake = useMemo(() => new Map(rows.map((r) => [r.id, parseIntake(r.message)] as const)), [rows]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = rows.filter((r) => (tab === 'all' || r.status === tab) && (biz === 'all' || r.business_type === biz) && (pri === 'all' || intake.get(r.id)?.priority === pri)
      && (!from || day(r.created_at) >= from) && (!to || day(r.created_at) <= to)
      && (!needle || r.company_name.toLowerCase().includes(needle) || typeLabel(r.business_type).toLowerCase().includes(needle) || (canSeeContact && `${r.contact_name ?? ''} ${r.contact_email ?? ''} ${intake.get(r.id)?.state ?? ''}`.toLowerCase().includes(needle))));
    const rank = (r: AppRow) => { const p = intake.get(r.id)?.priority; return p ? PRIORITY_RANK[p] : 0; };
    out.sort((a, b) => (sort === 'volume' ? rank(b) - rank(a) || b.created_at.localeCompare(a.created_at) : sort === 'name' ? a.company_name.localeCompare(b.company_name) : sort === 'oldest' ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)));
    return out;
  }, [rows, intake, tab, biz, pri, q, from, to, sort, canSeeContact]);

  useEffect(() => setPage(1), [tab, biz, pri, q, from, to, sort]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * PAGE, cur * PAGE);

  const exportCsv = () => {
    const esc = (v: string | null) => `"${(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Company', 'Business type', ...(canSeeContact ? ['Priority', 'State', 'Expected volume', 'Contact', 'Email', 'Phone', 'Website'] : []), 'Received', 'Status', 'Reviewed'];
    const body = list.map((r) => [r.company_name, r.business_type ? BUSINESS_TYPE_LABELS[r.business_type] : '', ...(canSeeContact ? [intake.get(r.id)?.priority ? PRIORITY_LABEL[intake.get(r.id)!.priority!] : '', intake.get(r.id)?.state ?? '', intake.get(r.id)?.volume ?? '', r.contact_name, r.contact_email, r.phone, r.website] : []), day(r.created_at), STATUS[r.status].label, r.reviewed_at ? day(r.reviewed_at) : ''].map((v) => esc(v ?? '')).join(','));
    const url = URL.createObjectURL(new Blob([[head.map((h) => esc(h)).join(','), ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `applications-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const tabs: readonly { id: Tab; label: string }[] = [{ id: 'all', label: 'All Applications' }, { id: 'new', label: 'Pending Review' }, { id: 'in_review', label: 'In Review' }, { id: 'approved', label: 'Approved' }, { id: 'rejected', label: 'Rejected' }];
  const ctl = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100';

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Applications</h1>
            <p className="text-[15px] text-slate-500">Review, approve, and manage wholesale applications.</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={exportCsv} disabled={list.length === 0} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export</button>
            {canReview && (
              <button type="button" onClick={() => setNewOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,182,212,0.45)] active:translate-y-0"><Plus aria-hidden="true" className="h-4 w-4" />New Application</button>
            )}
          </div>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Reveal delay={0.04}><Kpi label="Total Applications" value={counts.all} hint={`${recent} in the last 30 days`} Icon={FileText} grad="from-sky-50" icon="bg-sky-100 text-sky-600" /></Reveal>
        <Reveal delay={0.09}><Kpi label="Pending Review" value={counts.new} hint={counts.new ? 'Waiting for a decision' : 'Nothing waiting'} Icon={Clock3} grad="from-cyan-50" icon="bg-cyan-100 text-cyan-600" /></Reveal>
        <Reveal delay={0.14}><Kpi label="Approved" value={counts.approved} hint="Organizations created" Icon={CheckCircle2} grad="from-emerald-50" icon="bg-emerald-100 text-emerald-600" /></Reveal>
        <Reveal delay={0.19}><Kpi label="In Review" value={counts.in_review} hint={counts.in_review ? 'Being checked' : 'None in review'} Icon={Hourglass} grad="from-amber-50" icon="bg-amber-100 text-amber-600" /></Reveal>
        <Reveal delay={0.24}><Kpi label="Rejected" value={counts.rejected} hint="Declined with a reason" Icon={XCircle} grad="from-rose-50" icon="bg-rose-100 text-rose-500" /></Reveal>
      </div>

      <Reveal delay={0.12}>
        <section className="rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]">
          <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-x-2 border-b border-slate-100 px-4 pt-3">
            {tabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', tab === t.id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
                {t.label}
                <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', tab === t.id ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-600')}>{counts[t.id]}</span>
                {tab === t.id && <motion.span layoutId={reduce ? undefined : 'app-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 p-4">
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search applications</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={canSeeContact ? 'Search by organization, contact, email, or state...' : 'Search by organization...'} className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <Popover open={statusOpen} onOpenChange={setStatusOpen}>
              <PopoverTrigger asChild><button type="button" className={ctl}>{tab === 'all' ? 'Status' : STATUS[tab].label}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
              <PopoverContent align="end" className="w-52 p-1.5">
                {tabs.map((t) => <button key={t.id} type="button" onClick={() => { setTab(t.id); setStatusOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', tab === t.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{t.id === 'all' ? 'All statuses' : t.label}{tab === t.id && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
              </PopoverContent>
            </Popover>
            {canSeeContact && (
              <Popover open={priOpen} onOpenChange={setPriOpen}>
                <PopoverTrigger asChild><button type="button" className={ctl}>{pri === 'all' ? 'Priority' : `${PRIORITY_LABEL[pri]} priority`}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
                <PopoverContent align="end" className="w-52 p-1.5">
                  {(['all', 'high', 'medium', 'standard'] as const).map((p) => <button key={p} type="button" onClick={() => { setPri(p); setPriOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', pri === p ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{p === 'all' ? 'All priorities' : PRIORITY_LABEL[p]}{pri === p && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
                </PopoverContent>
              </Popover>
            )}
            <Popover open={bizOpen} onOpenChange={setBizOpen}>
              <PopoverTrigger asChild><button type="button" className={ctl}>{biz === 'all' ? 'Business Type' : BUSINESS_TYPE_LABELS[biz]}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
              <PopoverContent align="end" className="w-56 p-1.5">
                {(['all', ...BUSINESS_TYPES] as const).map((b) => <button key={b} type="button" onClick={() => { setBiz(b); setBizOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', biz === b ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{b === 'all' ? 'All types' : BUSINESS_TYPE_LABELS[b]}{biz === b && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
              </PopoverContent>
            </Popover>
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild><button type="button" className={ctl}><CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-500" />{from || to ? `${from ? pretty(from) : 'Any'} – ${to ? pretty(to) : 'Any'}` : 'Application Date'}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
              <PopoverContent align="end" className="w-72 space-y-3 p-4">
                <div className="text-xs font-medium text-slate-500"><p className="mb-1">From</p><DateField label="From" value={from} onChange={setFrom} {...(to ? { max: to } : {})} /></div>
                <div className="text-xs font-medium text-slate-500"><p className="mb-1">To</p><DateField label="To" value={to} onChange={setTo} {...(from ? { min: from } : {})} /></div>
                <button type="button" onClick={() => { setFrom(''); setTo(''); setDateOpen(false); }} className="text-xs font-semibold text-cyan-700 hover:underline">Clear dates</button>
              </PopoverContent>
            </Popover>
            <Popover open={sortOpen} onOpenChange={setSortOpen}>
              <PopoverTrigger asChild><button type="button" className={ctl}><ArrowUpDown aria-hidden="true" className="h-4 w-4 text-slate-500" />Sort: {SORTS.find((s) => s.id === sort)!.label}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
              <PopoverContent align="end" className="w-52 p-1.5">
                {SORTS.map((s) => <button key={s.id} type="button" onClick={() => { setSort(s.id); setSortOpen(false); }} className={cn('block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', sort === s.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{s.label}</button>)}
              </PopoverContent>
            </Popover>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead>
                <tr className="border-y border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Organization</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Business Type</th>
                  {canSeeContact && <th scope="col" className="px-3 py-3 font-semibold">Volume</th>}
                  <th scope="col" className="px-3 py-3 font-semibold">Contact</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Application Date</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {slice.map((r, i) => (
                    <motion.tr key={r.id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }} className="group border-b border-slate-100 last:border-0 transition-colors hover:bg-cyan-50/40">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <span aria-hidden="true" className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold', tone(r.company_name))}>{initials(r.company_name)}</span>
                          <span className="font-medium text-slate-900">{r.company_name}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">{r.business_type ? <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{BUSINESS_TYPE_LABELS[r.business_type]}</span> : <span className="text-slate-300">—</span>}</td>
                      {canSeeContact && (() => { const it = intake.get(r.id); return (
                        <td className="px-3 py-3.5">
                          {it?.priority ? <><span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', PRI_CLS[it.priority])}>{PRIORITY_LABEL[it.priority]}</span><p className="mt-1 text-xs text-slate-500">{it.state ?? ''}{it.state && it.tier !== null ? ' · ' : ''}{it.tier !== null ? (it.tier === 0 ? 'Start tier' : `Tier ${it.tier}`) : ''}</p></> : <span className="text-slate-300">—</span>}
                        </td>); })()}
                      <td className="px-3 py-3.5 text-sm">
                        {canSeeContact ? <><p className="font-medium text-slate-900">{r.contact_name}</p><p className="text-slate-500">{r.contact_email}</p></> : <span className="text-xs text-slate-400">Hidden for your role</span>}
                      </td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{pretty(r.created_at)}</td>
                      <td className="px-3 py-3.5"><StatusPill status={r.status} /></td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/hq-x7k4/applications/${r.id}`} prefetch={false} aria-label={`${(r.status === 'new' || r.status === 'in_review') && canReview ? 'Review' : 'View'} ${r.company_name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow"><Eye aria-hidden="true" className="h-4 w-4" /></Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${r.company_name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-60">
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/applications/${r.id}`}><Eye aria-hidden="true" />View details</Link></DropdownMenuItem>
                              {canReview && (r.status === 'new' || r.status === 'in_review') && (
                                <>
                                  <DropdownMenuSeparator />
                                  {r.status === 'new' ? (
                                    <form action={reviewApplicationAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="in_review" /><DropdownMenuItem asChild><button type="submit" className="w-full"><Hourglass aria-hidden="true" />Mark as In Review</button></DropdownMenuItem></form>
                                  ) : (
                                    <form action={reviewApplicationAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="pending" /><DropdownMenuItem asChild><button type="submit" className="w-full"><Undo2 aria-hidden="true" />Move back to Pending</button></DropdownMenuItem></form>
                                  )}
                                  <DropdownMenuItem asChild><Link href={`/hq-x7k4/applications/${r.id}`}><CheckCircle2 aria-hidden="true" />Approve or reject…</Link></DropdownMenuItem>
                                </>
                              )}
                              {(r.status === 'approved' && r.organization_id) || (canSeeContact && (r.contact_email || r.website)) ? <DropdownMenuSeparator /> : null}
                              {canSeeContact && r.contact_email && (
                                <DropdownMenuItem onSelect={(e) => { e.preventDefault(); void navigator.clipboard?.writeText(r.contact_email!).then(() => { setCopied(r.id); setTimeout(() => setCopied(null), 1600); }).catch(() => undefined); }}>
                                  {copied === r.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === r.id ? 'Copied' : 'Copy e-mail'}
                                </DropdownMenuItem>
                              )}
                              {canSeeContact && r.website && /^https?:\/\//i.test(r.website) && (
                                <DropdownMenuItem asChild><a href={r.website} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" />Visit website</a></DropdownMenuItem>
                              )}
                              {r.status === 'approved' && r.organization_id && (
                                <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.organization_id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{rows.length === 0 ? 'No applications yet.' : 'No applications match these filters.'}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 applications' : `Showing ${(cur - 1) * PAGE + 1}–${Math.min(cur * PAGE, list.length)} of ${list.length} application${list.length === 1 ? '' : 's'}`}</p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" onClick={() => setPage(n)} aria-current={n === cur ? 'page' : undefined} className={cn('h-9 w-9 rounded-lg border text-sm font-medium transition-all', n === cur ? 'border-cyan-500 bg-cyan-500 text-white shadow-[0_6px_16px_rgba(6,182,212,0.35)]' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>{n}</button>
                ))}
                <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        </section>
      </Reveal>

      {/* New application */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>New Application</DialogTitle>
            <DialogDescription>Record a request that arrived by e-mail or phone. It will appear as Pending Review.</DialogDescription>
          </DialogHeader>
          <form action={createApplicationAction} className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-600 sm:col-span-2">Company<input name="company" required maxLength={200} autoComplete="off" className={cn(input, 'mt-1.5 font-normal')} placeholder="Company name" /></label>
            <label className="block text-xs font-semibold text-slate-600 sm:col-span-2">Business type
              <Select name="businessType" defaultValue="" className={cn(input, 'mt-1.5 font-normal')}>
                <option value="">Select a type (optional)</option>
                {BUSINESS_TYPES.map((b) => <option key={b} value={b}>{BUSINESS_TYPE_LABELS[b]}</option>)}
              </Select>
            </label>
            <label className="block text-xs font-semibold text-slate-600">Contact name<input name="contactName" required maxLength={120} className={cn(input, 'mt-1.5 font-normal')} placeholder="Full name" /></label>
            <label className="block text-xs font-semibold text-slate-600">Contact e-mail<input name="contactEmail" type="email" required maxLength={254} className={cn(input, 'mt-1.5 font-normal')} placeholder="name@company.com" /></label>
            <label className="block text-xs font-semibold text-slate-600">Phone <span className="font-normal text-slate-400">(optional)</span><input name="phone" maxLength={40} className={cn(input, 'mt-1.5 font-normal')} /></label>
            <label className="block text-xs font-semibold text-slate-600">Website <span className="font-normal text-slate-400">(optional)</span><input name="website" maxLength={200} className={cn(input, 'mt-1.5 font-normal')} placeholder="https://" /></label>
            <label className="block text-xs font-semibold text-slate-600 sm:col-span-2">Message <span className="font-normal text-slate-400">(optional)</span><textarea name="message" rows={3} maxLength={2000} className={cn(input, 'mt-1.5 font-normal')} /></label>
            <DialogFooter className="sm:col-span-2">
              <button type="button" onClick={() => setNewOpen(false)} className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">Cancel</button>
              <button type="submit" className="rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.35)] transition-all hover:-translate-y-0.5">Add application</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Review / details */}
      <Dialog open={view !== null} onOpenChange={(o) => { if (!o) setView(null); }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          {view && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className={cn('flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold', tone(view.company_name))}>{initials(view.company_name)}</span>
                  <div><DialogTitle>{view.company_name}</DialogTitle><DialogDescription>Received {pretty(view.created_at)}{view.reviewed_at ? ` · reviewed ${pretty(view.reviewed_at)}` : ''}</DialogDescription></div>
                </div>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap items-center gap-2"><StatusPill status={view.status} />{view.business_type && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{BUSINESS_TYPE_LABELS[view.business_type]}</span>}</div>
                {canSeeContact ? (
                  <dl className="grid gap-x-6 gap-y-2 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                    <div><dt className="text-xs text-slate-500">Contact</dt><dd className="font-medium text-slate-900">{view.contact_name}</dd></div>
                    <div><dt className="text-xs text-slate-500">E-mail</dt><dd className="break-all font-medium text-slate-900">{view.contact_email}</dd></div>
                    {view.phone && <div><dt className="text-xs text-slate-500">Phone</dt><dd className="font-medium text-slate-900">{view.phone}</dd></div>}
                    {view.website && <div><dt className="text-xs text-slate-500">Website</dt><dd className="break-all font-medium text-slate-900">{view.website}</dd></div>}
                  </dl>
                ) : <p className="text-xs text-slate-500">Contact details are hidden for your role.</p>}
                {view.message && <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-slate-800">{view.message}</p>}
                {view.review_note && <p className="text-xs text-slate-500">Note: {view.review_note}</p>}
                {view.organization_id && <p><Link className="font-semibold text-cyan-700 underline" href={`/hq-x7k4/organizations/${view.organization_id}`}>Open the organization</Link></p>}
                {canReview && (view.status === 'new' || view.status === 'in_review') && (
                  <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <form action={reviewApplicationAction} className="space-y-3 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
                      <input type="hidden" name="id" value={view.id} /><input type="hidden" name="decision" value="approve" />
                      <label className="block text-xs font-semibold text-slate-600">Organization code<input name="orgCode" required maxLength={20} defaultValue={suggestOrgCode(view.company_name)} className={cn(input, 'mt-1.5 font-normal')} /></label>
                      <label className="block text-xs font-semibold text-slate-600">Note <span className="font-normal text-slate-400">(optional)</span><input name="note" maxLength={300} className={cn(input, 'mt-1.5 font-normal')} /></label>
                      <p className="text-xs text-slate-500">Creates the organization on prepay terms. If the contact already has a confirmed account they become its owner.</p>
                      <button type="submit" className="w-full rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-500">Approve</button>
                    </form>
                    <form action={reviewApplicationAction} className="space-y-3 rounded-xl border border-rose-100 bg-rose-50/40 p-4">
                      <input type="hidden" name="id" value={view.id} /><input type="hidden" name="decision" value="reject" />
                      <label className="block text-xs font-semibold text-slate-600">Reason <span className="font-normal text-rose-500">(required)</span><input name="note" required maxLength={300} className={cn(input, 'mt-1.5 font-normal')} /></label>
                      <button type="submit" className="w-full rounded-full border border-rose-200 bg-white px-5 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50">Reject</button>
                    </form>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
