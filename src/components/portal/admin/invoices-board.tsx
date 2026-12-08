'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Building2, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock3, Coins, Copy, Download, Eye, FileText, Layers, MoreHorizontal, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { CountUp, Reveal } from './motion';

export type InvoiceListRow = {
  invoice_id: string; invoice_number: string; kind: 'order' | 'setup' | 'funding'; order_number: string | null; status: 'open' | 'partially_paid' | 'paid' | 'void';
  total_cents: number; paid_cents: number; issued_at: string; due_at: string; pending_payments: number; organization_id: string; organization_name: string; organization_code: string;
};
export type AgingTile = { id: string; label: string; cents: number; count: number };
type Tab = 'all' | InvoiceListRow['status'];

const PAGE = 10;
const STATUS = { open: { label: 'Waiting for payment', cls: 'bg-amber-100 text-amber-700' }, partially_paid: { label: 'Partially paid', cls: 'bg-sky-100 text-sky-700' }, paid: { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' }, void: { label: 'Void', cls: 'bg-slate-100 text-slate-600' } } as const;
const AGING_CLS = ['bg-emerald-50 text-emerald-800', 'bg-amber-50 text-amber-800', 'bg-orange-50 text-orange-800', 'bg-rose-50 text-rose-800', 'bg-rose-100 text-rose-900'];
const usd = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const what = (r: InvoiceListRow) => r.order_number ?? (r.kind === 'setup' ? 'Setup fee' : 'Funding');
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const ctl = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100';

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly { id: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.id === value) ?? options[0]!;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><button type="button" className={ctl}><span className="text-slate-500">{label}:</span><span className="max-w-[10rem] truncate font-medium text-slate-900">{cur.label}</span><ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button></PopoverTrigger>
      <PopoverContent align="end" className="max-h-72 w-56 overflow-auto p-1.5">
        {options.map((o) => <button key={o.id} type="button" onClick={() => { onChange(o.id); setOpen(false); }} className={cn('flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-slate-100', value === o.id ? 'font-semibold text-cyan-700' : 'text-slate-700')}>{o.label}{value === o.id && <Check aria-hidden="true" className="h-4 w-4" />}</button>)}
      </PopoverContent>
    </Popover>
  );
}

function Kpi({ label, value, kind, Icon, icon }: { label: string; value: number; kind: 'int' | 'money'; Icon: typeof FileText; icon: string }) {
  return (
    <div className={cn(panel, 'flex h-full items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]')}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', icon)}><Icon aria-hidden="true" className="h-6 w-6" /></span>
      <div className="min-w-0"><p className="text-sm text-slate-600">{label}</p><p className="font-portal-heading text-2xl font-extrabold tracking-tight text-slate-900"><CountUp value={value} kind={kind} /></p></div>
    </div>
  );
}

/** Invoices screen: status tabs, receivables aging, totals, search and filters, export and a paged table. All figures come from the database. */
export function InvoicesBoard({ rows, aging, initial, capped }: { rows: readonly InvoiceListRow[]; aging: readonly AgingTile[]; initial: Tab; capped: boolean }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>(initial);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const [org, setOrg] = useState('all');
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);

  const live = rows.filter((r) => r.status !== 'void');
  const total = live.reduce((s, r) => s + r.total_cents, 0);
  const paid = live.reduce((s, r) => s + r.paid_cents, 0);
  const pending = rows.reduce((s, r) => s + r.pending_payments, 0);
  const counts: Record<Tab, number> = { all: rows.length, open: 0, partially_paid: 0, paid: 0, void: 0 };
  for (const r of rows) counts[r.status] += 1;
  const orgs = useMemo(() => [...new Map(rows.map((r) => [r.organization_id, `${r.organization_name} (${r.organization_code})`])).entries()].sort((a, b) => a[1].localeCompare(b[1])), [rows]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => (tab === 'all' || r.status === tab) && (kind === 'all' || r.kind === kind) && (org === 'all' || r.organization_id === org)
      && (!needle || [r.invoice_number, r.organization_name, r.organization_code, what(r)].some((v) => v.toLowerCase().includes(needle))));
  }, [rows, tab, kind, org, q]);
  useEffect(() => setPage(1), [tab, kind, org, q]);
  useEffect(() => setTab(initial), [initial]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * PAGE, cur * PAGE);

  const exportCsv = () => {
    const esc = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
    const body = list.map((r) => [r.invoice_number, r.organization_name, r.organization_code, what(r), r.issued_at.slice(0, 10), r.due_at.slice(0, 10), STATUS[r.status].label, (r.total_cents / 100).toFixed(2), (r.paid_cents / 100).toFixed(2)].map(esc).join(','));
    const url = URL.createObjectURL(new Blob([[['Invoice', 'Organization', 'Code', 'Order', 'Issued', 'Due', 'Status', 'Total (USD)', 'Paid (USD)'].map(esc).join(','), ...body].join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `invoices-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const tabs: readonly { id: Tab; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'open', label: 'Waiting for payment' }, { id: 'partially_paid', label: 'Partially paid' }, { id: 'paid', label: 'Paid' }, { id: 'void', label: 'Void' }];

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', tab === t.id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {t.label}<span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', tab === t.id ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-600')}>{counts[t.id]}</span>
            {tab === t.id && <motion.span layoutId={reduce ? undefined : 'inv-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          </button>
        ))}
        <Link href="/hq-x7k4/invoices/payments" className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-600 hover:text-slate-900">Payment reconciliation{pending > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">{pending}</span>}</Link>
      </div>

      <Reveal delay={0.04}>
        <section className={cn(panel, 'p-5')}>
          <h2 className="flex items-center gap-3 text-sm font-bold text-slate-900"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600"><Layers aria-hidden="true" className="h-4 w-4" /></span>Receivables aging (open and partially paid)</h2>
          <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {aging.map((a, i) => (
              <motion.div key={a.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.06 }} className={cn('rounded-xl p-3.5', AGING_CLS[i])}>
                <dt className="text-xs font-medium">{a.label}</dt>
                <dd className="mt-1 font-portal-heading text-xl font-extrabold"><CountUp value={a.cents} kind="money" /> <span className="text-xs font-medium opacity-70">({a.count})</span></dd>
              </motion.div>
            ))}
          </dl>
        </section>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Reveal delay={0.06}><Kpi label="Total invoices" value={rows.length} kind="int" Icon={FileText} icon="bg-sky-100 text-sky-600" /></Reveal>
        <Reveal delay={0.1}><Kpi label="Total amount" value={total} kind="money" Icon={Coins} icon="bg-violet-100 text-violet-600" /></Reveal>
        <Reveal delay={0.14}><Kpi label="Total paid" value={paid} kind="money" Icon={CheckCircle2} icon="bg-emerald-100 text-emerald-600" /></Reveal>
        <Reveal delay={0.18}><Kpi label="Open amount" value={total - paid} kind="money" Icon={Clock3} icon="bg-amber-100 text-amber-600" /></Reveal>
      </div>

      <Reveal delay={0.1}>
        <section className={panel}>
          <div className="flex flex-wrap items-center gap-3 p-4">
            <h2 className="mr-auto font-portal-heading text-lg font-bold text-slate-900">Invoices</h2>
            <label className="relative min-w-[240px] flex-1 md:max-w-sm">
              <span className="sr-only">Search invoices</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search invoices, organizations, orders..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <Select label="Type" value={kind} onChange={setKind} options={[{ id: 'all', label: 'All' }, { id: 'order', label: 'Order' }, { id: 'setup', label: 'Setup fee' }, { id: 'funding', label: 'Funding' }]} />
            <Select label="Organization" value={org} onChange={setOrg} options={[{ id: 'all', label: 'All' }, ...orgs.map(([id, label]) => ({ id, label }))]} />
            <button type="button" onClick={exportCsv} disabled={list.length === 0} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <caption className="sr-only">Invoices</caption>
              <thead>
                <tr className="border-y border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Invoice</th><th scope="col" className="px-3 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Order</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Due</th><th scope="col" className="px-3 py-3 font-semibold">Status</th><th scope="col" className="px-3 py-3 text-right font-semibold">Total</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">Paid</th><th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                  {slice.map((r, i) => (
                    <motion.tr key={r.invoice_id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40">
                      <td className="px-6 py-3.5"><Link href={`/hq-x7k4/invoices/${r.invoice_id}`} className="text-sm font-semibold tracking-tight text-indigo-600 hover:underline">{r.invoice_number}</Link></td>
                      <td className="px-3 py-3.5 text-sm text-slate-900">{r.organization_name} <span className="text-slate-500">({r.organization_code})</span></td>
                      <td className="px-3 py-3.5 text-sm text-slate-700">{what(r)}</td>
                      <td className="px-3 py-3.5 text-sm tabular-nums text-slate-700">{r.due_at.slice(0, 10)}</td>
                      <td className="px-3 py-3.5"><span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', STATUS[r.status].cls)}>{STATUS[r.status].label}</span>{r.pending_payments > 0 && <span className="ml-2 text-xs font-medium text-amber-700">{r.pending_payments} to review</span>}</td>
                      <td className="px-3 py-3.5 text-right text-sm font-semibold tabular-nums text-slate-900">{usd(r.total_cents)}</td>
                      <td className="px-3 py-3.5 text-right text-sm tabular-nums text-slate-700">{usd(r.paid_cents)}</td>
                      <td className="px-6 py-3.5">
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${r.invoice_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/invoices/${r.invoice_id}`}><Eye aria-hidden="true" />View invoice</Link></DropdownMenuItem>
                              <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${r.organization_id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); void navigator.clipboard?.writeText(r.invoice_number).then(() => { setCopied(r.invoice_id); setTimeout(() => setCopied(null), 1600); }).catch(() => undefined); }}>{copied === r.invoice_id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === r.invoice_id ? 'Copied' : 'Copy invoice number'}</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
            {slice.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{rows.length === 0 ? 'No invoices yet. Invoices are created automatically when customers place orders.' : 'No invoices match these filters.'}</p>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 invoices' : `Showing ${(cur - 1) * PAGE + 1}–${Math.min(cur * PAGE, list.length)} of ${list.length} invoice${list.length === 1 ? '' : 's'}`}{capped ? '. Totals and aging cover the 200 most recent invoices only.' : ''}</p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, cur - 3), Math.max(0, cur - 3) + 5).map((p) => (
                  <button key={p} type="button" onClick={() => setPage(p)} aria-current={p === cur ? 'page' : undefined} className={cn('h-9 w-9 rounded-lg border text-sm font-medium transition-all', p === cur ? 'border-cyan-500 bg-cyan-500 text-white shadow-[0_6px_16px_rgba(6,182,212,0.35)]' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>{p}</button>
                ))}
                <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
