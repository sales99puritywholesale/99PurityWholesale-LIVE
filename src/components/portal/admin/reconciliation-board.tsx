'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock3, Copy, Download, Search, Upload, X, XCircle } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';
import { matchPayments, readStatement, type Match, type StatementLine } from '@/lib/portal/billing/statement';
import { confirmPaymentAction, rejectPaymentAction } from '@/app/(portal)/hq-x7k4/billing-actions';
import { MethodPill } from '../method-pill';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { DateField, DateRangeControls } from './date-range';
import { CountUp, Reveal } from './motion';
import { Select } from '@/components/portal/ui/select';

export type ReconRow = {
  payment_id: string; invoice_id: string; invoice_number: string; invoice_status: 'open' | 'partially_paid' | 'paid' | 'void'; invoice_total_cents: number; invoice_paid_cents: number;
  organization_name: string; organization_code: string; method: string; status: 'reported' | 'confirmed' | 'rejected' | 'duplicate'; claimed_cents: number; confirmed_cents: number | null;
  reference: string | null; sent_on: string | null; note: string | null; created_at: string; received_on?: string | null | undefined; entered_by_staff?: boolean | undefined;
};
export type ReconTab = ReconRow['status'] | 'all';

const SIZES = [10, 25, 50] as const;
const STORE = 'recon-statement';
const STATUS = {
  reported: { label: 'Awaiting review', cls: 'bg-amber-100 text-amber-700' }, confirmed: { label: 'Confirmed', cls: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rejected', cls: 'bg-rose-100 text-rose-700' }, duplicate: { label: 'Duplicate', cls: 'bg-slate-100 text-slate-600' },
} as const;
const METHOD: Record<string, string> = { wire: 'Wire', zelle: 'Zelle', ach: 'ACH', check: 'Check', other: 'Other' };
const usd = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const remainingOf = (r: ReconRow) => (r.invoice_status === 'void' ? 0 : Math.max(r.invoice_total_cents - r.invoice_paid_cents, 0));
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';

function Kpi({ label, value, hint, Icon, icon }: { label: string; value: number; hint: ReactNode; Icon: typeof Clock3; icon: string }) {
  return (
    <div className={cn(panel, 'flex h-full items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]')}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-6 w-6" /></span>
      <div className="min-w-0"><p className="text-sm text-slate-600">{label}</p><p className="font-portal-heading text-2xl font-extrabold tracking-tight text-slate-900"><CountUp value={value} kind="int" /></p><p className="truncate text-xs text-slate-500">{hint}</p></div>
    </div>
  );
}

function Picker({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly (readonly [id: string, label: string])[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={label} className="inline-flex h-11 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100">
          {options.find(([id]) => id === value)?.[1]}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-52 p-1.5">
        {options.map(([id, text]) => (
          <button key={id} type="button" onClick={() => { onChange(id); setOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100">
            {text}{id === value && <Check aria-hidden="true" className="h-4 w-4 text-cyan-600" />}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function Review({ r, canConfirm, today }: { r: ReconRow; canConfirm: boolean; today: string }) {
  const remaining = remainingOf(r);
  const ids = (<><input type="hidden" name="paymentId" value={r.payment_id} /><input type="hidden" name="from" value="queue" /></>);
  return (
    <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 px-5 py-4">
      {r.claimed_cents > remaining && <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">The reported amount ({usd(r.claimed_cents)}) is more than what is still owed ({usd(remaining)}). Check that this money was not already recorded.</p>}
      {r.note && <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Customer note:</span> {r.note}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {canConfirm ? (
          <form action={confirmPaymentAction} className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-4">
            {ids}
            <p className="text-sm font-bold text-slate-900">Money received: confirm</p>
            <div className="grid grid-cols-2 gap-3">
              <label><span className={lab}>Amount received (USD)</span><input name="amount" required inputMode="decimal" defaultValue={(Math.min(r.claimed_cents, remaining) / 100).toFixed(2)} className={input} /></label>
              <div><span className={lab}>Date received</span><DateField name="receivedOn" label="Date received" defaultValue={today} max={today} /></div>
            </div>
            <label className="block"><span className={lab}>Bank reference (optional)</span><input name="bankReference" maxLength={120} className={input} /></label>
            <label className="block"><span className={lab}>Note (optional)</span><input name="note" maxLength={300} className={input} /></label>
            <button type="submit" className="rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5">Confirm payment</button>
          </form>
        ) : <p className="text-sm text-slate-500">Your role can review but not confirm payments.</p>}
        <form action={rejectPaymentAction} className="space-y-3 rounded-2xl border border-rose-100 bg-white p-4">
          {ids}
          <p className="text-sm font-bold text-slate-900">Not received: reject</p>
          <label className="block"><span className={lab}>Outcome</span><Select name="outcome" className={input} defaultValue="rejected"><option value="rejected">Rejected (funds not received)</option><option value="duplicate">Duplicate report</option></Select></label>
          <label className="block"><span className={lab}>Reason (required, kept in the history)</span><input name="note" required maxLength={300} className={input} /></label>
          <button type="submit" className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:text-rose-600">Reject</button>
        </form>
      </div>
    </div>
  );
}

function MatchCell({ r, match, loaded }: { r: ReconRow; match: Match | undefined; loaded: boolean }) {
  if (!loaded || (r.status !== 'reported' && r.status !== 'confirmed')) return <span className="text-xs text-slate-400">—</span>;
  if (!match) return <><span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">No match</span><p className="mt-1 text-[11px] text-slate-500">Not in the imported statement</p></>;
  return (
    <>
      <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold', match.level === 'found' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>{match.level === 'found' ? 'Match found' : 'Possible match'}</span>
      <p className="mt-1 max-w-[14rem] truncate text-[11px] text-slate-500" title={match.line.text}>{match.line.date} · {usd(match.line.cents)}{match.line.text ? ` · ${match.line.text}` : ''}</p>
    </>
  );
}

/** Payment reconciliation: what customers say they sent, checked against the bank. Review a waiting payment to confirm or reject it. */
export function ReconciliationBoard({ rows, initial, canConfirm, today, capped }: { rows: readonly ReconRow[]; initial: ReconTab; canConfirm: boolean; today: string; capped: boolean }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<ReconTab>(initial);
  const [q, setQ] = useState('');
  const [method, setMethod] = useState('all');
  const [source, setSource] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [size, setSize] = useState<number>(SIZES[0]);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const [statement, setStatement] = useState<{ name: string; lines: StatementLine[] } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // the statement stays in this browser tab only: it is never uploaded
  useEffect(() => { try { const kept = sessionStorage.getItem(STORE); if (kept) setStatement(JSON.parse(kept) as { name: string; lines: StatementLine[] }); } catch { /* storage unavailable */ } }, []);
  const keep = (v: { name: string; lines: StatementLine[] } | null) => {
    setStatement(v);
    try { if (v) sessionStorage.setItem(STORE, JSON.stringify(v)); else sessionStorage.removeItem(STORE); } catch { /* too large or unavailable: kept in memory */ }
  };
  const importFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 2_000_000) { setFileError('The file is larger than 2 MB. Export a shorter date range.'); return; }
    const r = readStatement(await file.text());
    if ('error' in r) { setFileError(r.error); return; }
    setFileError(null);
    keep({ name: file.name, lines: r.lines });
  };
  const matches = useMemo(() => (statement ? matchPayments(rows, statement.lines) : new Map<string, Match>()), [rows, statement]);

  const by = (s: ReconRow['status']) => rows.filter((r) => r.status === s);
  const sum = (list: readonly ReconRow[]) => usd(list.reduce((n, r) => n + (r.status === 'confirmed' ? r.confirmed_cents ?? 0 : r.claimed_cents), 0));
  const waiting = by('reported');
  const oldest = waiting.reduce<string | null>((m, r) => (m === null || r.created_at < m ? r.created_at : m), null);
  const days = oldest ? Math.max(0, Math.floor((Date.parse(today) - Date.parse(oldest.slice(0, 10))) / 86_400_000)) : 0;
  const hasSource = rows.some((r) => r.entered_by_staff !== undefined);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const found = rows.filter((r) => (tab === 'all' || r.status === tab) && (method === 'all' || r.method === method)
      && (source === 'all' || (source === 'staff') === !!r.entered_by_staff)
      && (!from || r.created_at.slice(0, 10) >= from) && (!to || r.created_at.slice(0, 10) <= to)
      && (!needle || [r.invoice_number, r.organization_name, r.organization_code, r.reference ?? ''].some((v) => v.toLowerCase().includes(needle))));
    // the queue is worked oldest first; history reads newest first
    return found.sort((a, b) => (tab === 'reported' ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)));
  }, [rows, tab, method, source, from, to, q]);
  useEffect(() => { setPage(1); setOpen(null); }, [tab, method, source, from, to, q, size]);
  useEffect(() => setTab(initial), [initial]);
  const pages = Math.max(1, Math.ceil(list.length / size));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * size, cur * size);
  const filtered = !!(q || from || to) || method !== 'all' || source !== 'all';

  const exportCsv = () => {
    const esc = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
    const head = ['Reported', 'Organization', 'Code', 'Invoice', 'Method', 'Reference', 'Status', 'Source', 'Reported (USD)', 'Confirmed (USD)', 'Statement match'];
    const body = list.map((r) => [r.created_at.slice(0, 10), r.organization_name, r.organization_code, r.invoice_number, METHOD[r.method] ?? r.method, r.reference ?? '', STATUS[r.status].label, r.entered_by_staff ? 'Staff' : 'Customer', (r.claimed_cents / 100).toFixed(2), r.confirmed_cents === null ? '' : (r.confirmed_cents / 100).toFixed(2), matches.get(r.payment_id)?.level ?? '']);
    const url = URL.createObjectURL(new Blob([[head, ...body].map((line) => line.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `payments-${today}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const tabs: readonly { id: ReconTab; label: string }[] = [{ id: 'reported', label: 'Awaiting review' }, { id: 'confirmed', label: 'Confirmed' }, { id: 'rejected', label: 'Rejected' }, { id: 'duplicate', label: 'Duplicate' }, { id: 'all', label: 'All' }];
  const button = 'inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow';

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0.04}><Kpi label="Awaiting review" value={waiting.length} hint={waiting.length ? `${sum(waiting)} · oldest ${days === 0 ? 'today' : `${days}d ago`}` : 'All caught up'} Icon={Clock3} icon="bg-amber-100 text-amber-600" /></Reveal>
        <Reveal delay={0.08}><Kpi label="Confirmed" value={by('confirmed').length} hint={sum(by('confirmed'))} Icon={CheckCircle2} icon="bg-emerald-100 text-emerald-600" /></Reveal>
        <Reveal delay={0.12}><Kpi label="Rejected" value={by('rejected').length} hint={sum(by('rejected'))} Icon={XCircle} icon="bg-rose-100 text-rose-600" /></Reveal>
        <Reveal delay={0.16}><Kpi label="Duplicate" value={by('duplicate').length} hint={sum(by('duplicate'))} Icon={Copy} icon="bg-violet-100 text-violet-600" /></Reveal>
      </div>

      <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', tab === t.id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {t.label}<span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', tab === t.id ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-600')}>{t.id === 'all' ? rows.length : by(t.id).length}</span>
            {tab === t.id && <motion.span layoutId={reduce ? undefined : 'recon-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          </button>
        ))}
      </div>

      <Reveal delay={0.08}>
        <section className={panel}>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <label className="relative min-w-[240px] flex-1 md:max-w-sm">
              <span className="sr-only">Search payments</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search invoice, organization, reference..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <DateRangeControls from={from} to={to} today={today} onChange={(f, t) => { setFrom(f); setTo(t); }} />
            <Picker label="Payment method" value={method} onChange={setMethod} options={[['all', 'All methods'], ...Object.entries(METHOD)]} />
            {hasSource && <Picker label="Source" value={source} onChange={setSource} options={[['all', 'All sources'], ['customer', 'Customer reported'], ['staff', 'Entered by staff']]} />}
            <label className={cn(button, 'ml-auto focus-within:ring-4 focus-within:ring-cyan-100')}><Upload aria-hidden="true" className="h-4 w-4" />Import statement<input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
            <button type="button" onClick={exportCsv} disabled={list.length === 0} className={cn(button, 'disabled:cursor-default disabled:opacity-50')}><Download aria-hidden="true" className="h-4 w-4" />Export</button>
          </div>
          {fileError && <p role="alert" className="mx-4 mb-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{fileError}</p>}
          {statement && (
            <div className="mx-4 mb-3 flex flex-wrap items-center gap-3 rounded-xl bg-cyan-50 p-3 text-sm text-cyan-900">
              <p className="mr-auto"><span className="font-semibold">{statement.name}</span>: {statement.lines.length} incoming line{statement.lines.length === 1 ? '' : 's'}. A match is a hint; check your bank before confirming. The file stays in this browser tab.</p>
              <button type="button" onClick={() => keep(null)} className="inline-flex items-center gap-1 font-semibold text-cyan-800 hover:underline"><X aria-hidden="true" className="h-4 w-4" />Remove</button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <caption className="sr-only">Payments</caption>
              <thead><tr className="border-y border-slate-100 text-sm text-slate-500">
                <th scope="col" className="px-5 py-3 font-semibold">Reference</th><th scope="col" className="px-3 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Invoice</th>
                <th scope="col" className="px-3 py-3 text-right font-semibold">Amount</th><th scope="col" className="px-3 py-3 font-semibold">Method</th><th scope="col" className="px-3 py-3 font-semibold">Statement match</th>
                <th scope="col" className="px-3 py-3 font-semibold">Reported on</th><th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr></thead>
              <tbody>
                {slice.map((r) => (
                  <Fragment key={r.payment_id}>
                    <motion.tr initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-b border-slate-100 transition-colors hover:bg-cyan-50/40">
                      <td className="px-5 py-3.5"><p className="max-w-[11rem] truncate text-sm font-semibold text-slate-900">{r.reference ?? 'No reference'}</p><span className={cn('mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold', STATUS[r.status].cls)}>{STATUS[r.status].label}</span>{r.entered_by_staff && <span className="ml-1.5 text-[11px] text-slate-500">by staff</span>}</td>
                      <td className="px-3 py-3.5 text-sm text-slate-900">{r.organization_name}<p className="text-xs text-slate-500">{r.organization_code}</p></td>
                      <td className="px-3 py-3.5"><Link href={`/hq-x7k4/invoices/${r.invoice_id}`} className="text-sm font-semibold text-indigo-600 hover:underline">{r.invoice_number}</Link><p className="text-xs text-slate-500">{usd(remainingOf(r))} owed</p></td>
                      <td className="px-3 py-3.5 text-right text-sm font-bold tabular-nums text-slate-900">{usd(r.status === 'confirmed' && r.confirmed_cents !== null ? r.confirmed_cents : r.claimed_cents)}</td>
                      <td className="px-3 py-3.5"><MethodPill method={r.method} /></td>
                      <td className="px-3 py-3.5"><MatchCell r={r} match={matches.get(r.payment_id)} loaded={!!statement} /></td>
                      <td className="px-3 py-3.5 text-sm tabular-nums text-slate-700">{r.created_at.slice(0, 10)}<p className="text-xs text-slate-500">{r.created_at.slice(11, 16)} UTC</p></td>
                      <td className="px-5 py-3.5 text-right">
                        {r.status === 'reported' ? (
                          <button type="button" aria-expanded={open === r.payment_id} onClick={() => setOpen(open === r.payment_id ? null : r.payment_id)} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-4 text-sm font-semibold text-cyan-700 transition-all hover:-translate-y-0.5 hover:shadow">
                            Review<ChevronDown aria-hidden="true" className={cn('h-4 w-4 transition-transform', open === r.payment_id && 'rotate-180')} />
                          </button>
                        ) : <Link href={`/hq-x7k4/invoices/${r.invoice_id}`} className="inline-flex h-10 items-center rounded-full border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:border-slate-300">View</Link>}
                      </td>
                    </motion.tr>
                    {open === r.payment_id && r.status === 'reported' && (
                      <tr><td colSpan={8} className="p-0">
                        <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} transition={{ duration: 0.28 }} className="overflow-hidden"><Review r={r} canConfirm={canConfirm} today={today} /></motion.div>
                      </td></tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{tab === 'reported' && !filtered ? 'No payments are waiting for review.' : 'No payments match these filters.'}</p>}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 payments' : `Showing ${(cur - 1) * size + 1}–${Math.min(cur * size, list.length)} of ${list.length} payment${list.length === 1 ? '' : 's'}`}{capped ? '. Only the first 200 of each status are loaded, so figures may be incomplete.' : ''}</p>
            <div className="flex items-center gap-3">
              <Picker label="Rows per page" value={String(size)} onChange={(v) => setSize(Number(v))} options={SIZES.map((n) => [String(n), `${n} per page`] as const)} />
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                <span className="text-sm text-slate-600">Page {cur} of {pages}</span>
                <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
