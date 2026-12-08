'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock3, Coins, Download, Eye, FileText, History, Layers, MoreHorizontal, Plus, Search, Send, ShoppingCart, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { Export } from '@/app/(portal)/client/export-actions';
import type { InvoicesPage } from '@/lib/portal/commerce/customer-orders';
import type { ListQuery } from '@/lib/portal/commerce/list-query';
import { INVOICE_STATUS_LABELS, PAYMENT_STATUS_LABELS, formatCents, isInvoiceStatus, isPaymentStatus } from '@/lib/portal/billing/invoices';
import { cn } from '@/lib/portal/utils';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { MethodPill } from '../method-pill';
import { DateRangeControls } from '../admin/date-range';
import { CountUp, Reveal } from '../admin/motion';
import { downloadCsv, useListNav } from './use-list-nav';

const CARD = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const H2 = 'font-portal-heading text-lg font-bold text-slate-900';
const PRIMARY = 'flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5';
const PILL: Record<string, string> = { open: 'bg-amber-100 text-amber-700', partially_paid: 'bg-sky-100 text-sky-700', paid: 'bg-emerald-100 text-emerald-700', void: 'bg-slate-100 text-slate-500', reported: 'bg-amber-50 text-amber-700', confirmed: 'bg-emerald-50 text-emerald-700', rejected: 'bg-rose-50 text-rose-600', duplicate: 'bg-slate-100 text-slate-500' };

const PAGE = 10;
const AGING_CLS = ['bg-emerald-50 text-emerald-800', 'bg-amber-50 text-amber-800', 'bg-orange-50 text-orange-800', 'bg-rose-50 text-rose-800', 'bg-rose-100 text-rose-900'];
const date = (iso: string) => iso.slice(0, 10);
type Row = InvoicesPage['invoices'][number];
const balance = (r: Row) => (r.status === 'void' ? 0 : r.total_cents - r.paid_cents);
const what = (r: { order_number: string | null; kind: string }) => r.order_number ?? (r.kind === 'setup' ? 'Setup fee' : 'Funding');

function Stat({ icon: Icon, tint, title, value, kind }: { icon: LucideIcon; tint: string; title: string; value: number; kind: 'int' | 'money' }) {
  return (
    <div className={cn(CARD, 'flex h-full items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]')}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', tint)}><Icon aria-hidden="true" className="h-6 w-6" /></span>
      <div className="min-w-0">
        <p className="text-sm text-slate-600">{title}</p>
        <p className="truncate font-portal-heading text-2xl font-extrabold tracking-tight text-slate-900"><CountUp value={value} kind={kind} /></p>
      </div>
    </div>
  );
}

/** Invoices and recent payments. Paying happens outside the portal (wire, Zelle, ACH); the customer reports it on the invoice and finance confirms it. */
export function InvoicesBoard({ organization, data, query, fees, title, canReport, now, exportRows }: {
  organization: { id: string; name: string }; data: InvoicesPage; query: ListQuery; fees: readonly { code: string; name: string; note: string | null | undefined; price: string }[];
  title: string; canReport: boolean; now: string; exportRows: (organizationId: string, query: ListQuery) => Promise<Export>;
}) {
  const reduce = useReducedMotion();
  const { go, search, text, pending } = useListNav(organization.id, query);
  const [exporting, setExporting] = useState<'busy' | 'failed' | 'cut' | null>(null);
  const href = (id: string) => `/client/purchases/${id}?org=${organization.id}`;
  const unpaid = (r: Row) => r.status === 'open' || r.status === 'partially_paid';
  const overdue = (r: Row) => unpaid(r) && Date.parse(r.due_at) < Date.parse(now);
  const TABS = [['all', 'All Invoices'], ['unpaid', 'Unpaid'], ['overdue', 'Overdue'], ['paid', 'Paid']] as const;
  const { invoices: rows, matching, counts, totals, due, payments } = data;
  const aging = data.aging.map((a) => ({ ...a, label: a.id === 'current' ? 'Not yet due' : `${a.id.replace('-', '–')} days late` }));
  const pages = Math.max(1, Math.ceil(matching / PAGE));
  const cur = query.page;
  const today = date(now);

  const exportCsv = async () => {
    setExporting('busy');
    try {
      const r = await exportRows(organization.id, { ...query, q: text });
      if (!r.ok) return setExporting('failed');
      downloadCsv(`invoices-${today}.csv`, [['Invoice', 'For', 'Issued', 'Due', 'Status', 'Total USD', 'Balance USD'], ...r.rows]);
      setExporting(r.truncated ? 'cut' : null);
    } catch {
      setExporting('failed');
    }
  };

  const report = (className: string, children: React.ReactNode) => (
    <Dialog>
      <DialogTrigger asChild><button type="button" className={className}>{children}</button></DialogTrigger>
      <DialogContent>
        <DialogTitle className="text-lg font-semibold">Report a payment</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-portal-muted">Choose the invoice you paid. Its page shows how to pay and has the form to report it.</DialogDescription>
        {totals.unpaid_count > due.length && <p className="mt-2 text-xs text-portal-muted">Showing the {due.length} oldest of {totals.unpaid_count} unpaid invoices. Open any other from the table.</p>}
        {due.length === 0 ? <p className="mt-4 text-sm text-portal-muted">You have no unpaid invoices.</p> : (
          <ul className="mt-3 max-h-72 divide-y divide-portal-border overflow-y-auto">
            {due.map((r) => (
              <li key={r.invoice_id}>
                <Link href={href(r.invoice_id)} className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-sm hover:bg-slate-50">
                  <span><span className="block font-semibold text-cyan-700">{r.invoice_number}</span><span className="text-xs text-portal-muted">{what(r)} · due {date(r.due_at)}</span></span>
                  <span className="font-semibold">{formatCents(r.balance_cents)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="space-y-4">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{title}</h1>
          <p className="text-[15px] text-slate-500">View invoices and report payments. Organization: {organization.name}.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="#payments" className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"><History aria-hidden="true" className="h-4 w-4 text-cyan-600" />Payment History</a>
          {canReport && report(cn(PRIMARY, 'px-5 py-2.5'), <><Plus aria-hidden="true" className="h-4 w-4" />Report a Payment</>)}
        </div>
      </Reveal>

      <div role="tablist" aria-label="Invoice status" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {TABS.map(([key, name]) => (
          <button key={key} type="button" role="tab" aria-selected={query.tab === key} onClick={() => go({ tab: key })} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', query.tab === key ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {name}<span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', query.tab === key ? 'bg-cyan-100 text-cyan-700' : 'bg-slate-100 text-slate-600')}>{counts[key]}</span>
            {query.tab === key && <motion.span {...(reduce ? {} : { layoutId: 'client-inv-tab' })} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          </button>
        ))}
      </div>

      <Reveal delay={0.04}>
        <section className={cn(CARD, 'p-5')}>
          <h2 className="flex items-center gap-3 text-sm font-bold text-slate-900"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600"><Layers aria-hidden="true" className="h-4 w-4" /></span>Amount due by age (unpaid and partially paid)</h2>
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
        <Reveal delay={0.06}><Stat icon={FileText} tint="bg-sky-100 text-sky-600" title="Total invoices" value={totals.count} kind="int" /></Reveal>
        <Reveal delay={0.1}><Stat icon={Coins} tint="bg-violet-100 text-violet-600" title="Total amount" value={totals.amount_cents} kind="money" /></Reveal>
        <Reveal delay={0.14}><Stat icon={CheckCircle2} tint="bg-emerald-100 text-emerald-600" title="Total paid" value={totals.paid_cents} kind="money" /></Reveal>
        <Reveal delay={0.18}><Stat icon={Clock3} tint="bg-amber-100 text-amber-600" title="Open amount" value={totals.open_cents} kind="money" /></Reveal>
      </div>

      <Reveal delay={0.12} className={CARD}>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <h2 className={cn(H2, 'mr-auto')}>Invoices</h2>
          <label className="relative min-w-[220px] flex-1 md:max-w-sm">
            <span className="sr-only">Search invoices</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={text} maxLength={60} onChange={(e) => search(e.target.value)} placeholder="Search invoices, orders..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
          </label>
          <DateRangeControls from={query.from} to={query.to} today={today} onChange={(from, to) => go({ from, to })} />
          {(query.from || query.to) && <button type="button" onClick={() => go({ from: '', to: '' })} className="text-sm font-semibold text-cyan-700 hover:underline">All time</button>}
          <button type="button" onClick={exportCsv} disabled={matching === 0 || exporting === 'busy'} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />{exporting === 'busy' ? 'Exporting…' : 'Export'}</button>
          {exporting === 'failed' && <p role="alert" className="w-full text-right text-xs text-rose-600">The export did not work. Please try again.</p>}
          {exporting === 'cut' && <p role="status" className="w-full text-right text-xs text-amber-700">The file holds the first 10,000 invoices. Narrow the dates to export the rest.</p>}
        </div>
        {rows.length === 0 ? <p className="px-6 py-14 text-center text-sm text-slate-500">{totals.count === 0 ? 'No invoices yet. An invoice is created automatically when you place an order.' : 'No invoices match these filters.'}</p> : (
          <div className={cn('overflow-x-auto transition-opacity', pending && 'opacity-60')} aria-busy={pending}>
            <table className="w-full min-w-[56rem] text-sm">
              <thead><tr className="border-y border-slate-100 text-left text-sm text-slate-500">{['Invoice', 'Order', 'Issued', 'Due', 'Status', 'Total', 'Balance', 'Actions'].map((h) => <th key={h} className={cn('px-3 py-3 font-semibold first:pl-6 last:pr-6', (h === 'Total' || h === 'Balance' || h === 'Actions') && 'text-right')}>{h}</th>)}</tr></thead>
              <tbody>
                <AnimatePresence mode="popLayout" initial={false}>
                {rows.map((r, i) => (
                  <motion.tr key={r.invoice_id} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.28, delay: reduce ? 0 : i * 0.03 }} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40">
                    <td className="whitespace-nowrap py-3.5 pl-6 pr-3"><Link href={href(r.invoice_id)} className="font-semibold tracking-tight text-indigo-600 hover:underline">{r.invoice_number}</Link></td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">{what(r)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-slate-600">{date(r.issued_at)}</td>
                    <td className="whitespace-nowrap px-3 py-3"><span className={overdue(r) ? 'rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600' : 'text-slate-600'}>{date(r.due_at)}{overdue(r) ? ' (overdue)' : ''}</span></td>
                    <td className="px-3 py-3">
                      <span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', PILL[r.status])}>{isInvoiceStatus(r.status) ? INVOICE_STATUS_LABELS[r.status] : r.status}</span>
                      {r.pending_payments > 0 && <span className="mt-1 block text-xs text-slate-500">{r.pending_payments} payment awaiting confirmation</span>}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-slate-900">{formatCents(r.total_cents)}</td>
                    <td className={cn('px-3 py-3 text-right font-semibold', overdue(r) ? 'text-rose-600' : 'text-slate-900')}>{formatCents(balance(r))}</td>
                    <td className="py-3 pl-3 pr-6">
                      <div className="flex items-center justify-end gap-2">
                        {unpaid(r) && <Link href={href(r.invoice_id)} className="whitespace-nowrap rounded-full bg-cyan-600 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-700">Pay now</Link>}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild><button type="button" aria-label={`Actions for ${r.invoice_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700 hover:shadow data-[state=open]:border-cyan-300"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild><Link href={href(r.invoice_id)}><Eye aria-hidden="true" />View invoice</Link></DropdownMenuItem>
                            {r.order_number && <DropdownMenuItem asChild><Link href={`/client/orders?org=${organization.id}`}><ShoppingCart aria-hidden="true" />Go to orders</Link></DropdownMenuItem>}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4">
          <p className="text-sm text-slate-500">{rows.length === 0 ? 'Showing 0 invoices' : `Showing ${(cur - 1) * PAGE + 1}–${(cur - 1) * PAGE + rows.length} of ${matching} invoice${matching === 1 ? '' : 's'}`}</p>
          {pages > 1 && (
            <nav aria-label="Pagination" className="flex items-center gap-2">
              <button type="button" onClick={() => go({ page: cur - 1 })} disabled={cur <= 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
              {Array.from({ length: Math.min(5, pages) }, (_, i) => Math.max(1, Math.min(cur - 2, pages - 4)) + i).map((n) => (
                <button key={n} type="button" onClick={() => go({ page: n })} aria-current={n === cur ? 'page' : undefined} className={cn('h-9 w-9 rounded-lg border text-sm font-medium transition-all', n === cur ? 'border-cyan-500 bg-cyan-500 text-white shadow-[0_6px_16px_rgba(6,182,212,0.35)]' : 'border-slate-200 text-slate-700 hover:bg-slate-50')}>{n}</button>
              ))}
              <button type="button" onClick={() => go({ page: cur + 1 })} disabled={cur >= pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
            </nav>
          )}
        </div>
      </Reveal>

      <div className="grid items-start gap-4 xl:grid-cols-[22rem_1fr]">
        <div className="space-y-4">
        <Reveal delay={0.1} className={cn(CARD, 'p-5')}>
          <h2 className={cn(H2, 'flex items-center gap-2')}><Send aria-hidden="true" className="h-4 w-4 text-cyan-600" />Make a Payment</h2>
          <p className="mt-2 text-sm text-slate-500">Pay by wire, Zelle or ACH using the details on your invoice, then report it here. Our finance team confirms it.</p>
          <div className="mt-3 flex flex-wrap gap-2">{['wire', 'zelle', 'ach'].map((m) => <MethodPill key={m} method={m} />)}</div>
          {canReport ? report(cn(PRIMARY, 'mt-4 w-full py-3'), <><Send aria-hidden="true" className="h-4 w-4" />Report a Payment</>) : <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">Only an organization owner can report a payment.</p>}
        </Reveal>
        {fees.length > 0 && (
          <Reveal delay={0.12} className={cn(CARD, 'p-5')}>
            <h2 className={H2}>Fee Schedule</h2>
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              {fees.map((f) => <li key={f.code} className="flex justify-between gap-3 py-2.5"><span className="text-slate-600">{f.name}{f.note ? <span className="block text-xs text-slate-400">{f.note}</span> : null}</span><span className="shrink-0 font-semibold text-slate-900">{f.price}</span></li>)}
            </ul>
            <p className="mt-2 text-xs text-slate-400">Fees and charges are billed by invoice.</p>
          </Reveal>
        )}
        </div>
        <Reveal delay={0.15} className={cn(CARD, 'scroll-mt-24 p-5')}>
          <div id="payments" className="scroll-mt-24"><h2 className={H2}>Recent Payments</h2></div>
          {payments.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">No payments yet.</p> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[34rem] text-sm">
                <thead><tr className="bg-slate-50 text-left text-xs text-slate-500">{['Date', 'Invoice', 'Method', 'Reference', 'Status', 'Amount'].map((h) => <th key={h} className="px-3 py-2 font-medium first:rounded-l-lg last:rounded-r-lg last:text-right">{h}</th>)}</tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.payment_id} className="border-b border-slate-100 last:border-0">
                      <td className="whitespace-nowrap px-3 py-3 text-slate-600">{date(p.date)}</td>
                      <td className="whitespace-nowrap px-3 py-3"><Link href={href(p.invoice_id)} className="font-semibold text-cyan-700 hover:underline">{p.invoice_number}</Link></td>
                      <td className="whitespace-nowrap px-3 py-3"><MethodPill method={p.method} /></td>
                      <td className="max-w-[10rem] truncate px-3 py-3 text-slate-600">{p.reference ?? '—'}</td>
                      <td className="px-3 py-3"><span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', PILL[p.status])}>{isPaymentStatus(p.status) ? PAYMENT_STATUS_LABELS[p.status] : p.status}</span></td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-900">{formatCents(p.cents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Reveal>
      </div>
    </div>
  );
}
