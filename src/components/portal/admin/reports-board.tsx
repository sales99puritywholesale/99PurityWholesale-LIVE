'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Columns3, Download, Mail, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { sendReportSummaryAction } from '@/app/(portal)/hq-x7k4/ops-actions';
import { cellText, toCsv, usd, type ReportColumn } from '@/lib/portal/aftersales/model';
import type { ReportDashboard } from '@/lib/portal/aftersales/dashboard';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Select } from '../ui/select';
import { AgingDonut } from './charts';
import { DateRangeControls } from './date-range';
import { CountUp } from './motion';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const quiet = 'inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40';
const primary = 'inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:opacity-40';
const COLORS = ['#0891b2', '#38bdf8', '#2563eb', '#a5f3fc', '#cbd5e1'];

export type ReportTable = { title: string; hint: string; file: string; columns: readonly ReportColumn[]; rows: readonly Record<string, unknown>[]; share?: string; truncated?: boolean };
export type ReportTab = { id: string; label: string };

const pretty = (slug: string) => slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const short = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Delta({ now, before }: { now: number; before: number }) {
  if (before === 0) return <span className="text-xs text-slate-400">{now === 0 ? 'No change' : 'Nothing the period before'}</span>;
  const pct = ((now - before) / Math.abs(before)) * 100;
  return <span className="text-xs text-slate-500"><span className={cn('font-semibold', pct > 0 ? 'text-emerald-600' : pct < 0 ? 'text-rose-600' : 'text-slate-500')}>{pct > 0 ? '↑' : pct < 0 ? '↓' : ''} {Math.abs(pct).toFixed(1)}%</span> vs period before</span>;
}

function SalesChart({ points }: { points: ReportDashboard['daily'] }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 220, T = 10, B = 24;
  const max = Math.max(1, ...points.map((p) => p.sales_cents));
  const x = (i: number) => (points.length <= 1 ? W / 2 : 6 + (i * (W - 12)) / (points.length - 1));
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.sales_cents)}`).join(' ');
  const h = hover === null ? null : points[hover];
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Sales per day" onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(points.length - 1, Math.round(((e.clientX - r.left) / r.width) * (points.length - 1))))); }}>
        {[0, 0.5, 1].map((f) => <line key={f} x1="0" x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#e8edf3" strokeDasharray={f ? '3 4' : undefined} />)}
        {points.length > 1 && <motion.path d={`${line} L${x(points.length - 1)},${H - B} L${x(0)},${H - B} Z`} fill="#06b6d4" fillOpacity="0.12" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }} />}
        <motion.path d={line} fill="none" stroke="#0891b2" strokeWidth="2.2" strokeLinejoin="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
        {h && hover !== null && <circle cx={x(hover)} cy={y(h.sales_cents)} r="5" fill="#fff" stroke="#0891b2" strokeWidth="2.5" />}
        {points.length > 0 && <><text x="0" y={H - 6} fontSize="12" fill="#7b8794">{short(points[0]!.day)}</text><text x={W} y={H - 6} textAnchor="end" fontSize="12" fill="#7b8794">{short(points[points.length - 1]!.day)}</text></>}
      </svg>
      <p className="mt-1 text-xs text-slate-500">{h ? `${short(h.day)}: ${usd(h.sales_cents)}` : `Best day ${usd(Math.max(0, ...points.map((p) => p.sales_cents)))}`}</p>
    </div>
  );
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function Table({ table }: { table: ReportTable }) {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [q, setQ] = useState('');
  const [per, setPer] = useState(25);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [q, per, table]);
  const columns = table.columns.filter((c) => !hidden.has(c.key));
  const needle = q.trim().toLowerCase();
  const list = needle ? table.rows.filter((r) => table.columns.some((c) => String(r[c.key] ?? '').toLowerCase().includes(needle))) : table.rows;
  const total = table.share ? table.rows.reduce((s, r) => s + Number(r[table.share!] ?? 0), 0) : 0;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const cur = Math.min(page, pages);
  const num = (c: ReportColumn) => c.kind === 'cents' || c.kind === 'int';
  const toggle = (key: string) => setHidden((h) => { const next = new Set(h); if (next.has(key)) next.delete(key); else if (next.size < table.columns.length - 1) next.add(key); return next; });
  return (
    <section className={cn(panel, 'overflow-hidden')}>
      <header className="flex flex-wrap items-center gap-3 px-5 py-4">
        <div className="mr-auto"><h2 className="font-portal-heading text-lg font-bold text-slate-900">{table.title}</h2><p className="text-xs text-slate-500">{table.hint}</p></div>
        <label className="relative"><span className="sr-only">Search this report</span><Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="h-11 w-52 rounded-full border border-slate-200 pl-11 pr-4 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" /></label>
        <DropdownMenu>
          <DropdownMenuTrigger className={quiet}><Columns3 aria-hidden="true" className="h-4 w-4" />Columns</DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table.columns.map((c) => <DropdownMenuItem key={c.key} onSelect={(e) => { e.preventDefault(); toggle(c.key); }}><span className={cn('mr-2 w-3', hidden.has(c.key) && 'invisible')}>✓</span>{c.label}</DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <button type="button" disabled={list.length === 0} onClick={() => download(table.file, toCsv(columns, list))} className={primary}><Download aria-hidden="true" className="h-4 w-4" />Download CSV</button>
      </header>
      {table.truncated && <p className="px-5 pb-3 text-xs text-amber-600">Only the first 2000 rows are included. Narrow the period to see the rest.</p>}
      {list.length === 0 ? <p className="border-t border-slate-100 px-5 py-10 text-center text-sm text-slate-500">{needle ? 'Nothing matches your search.' : 'Nothing to report for this selection.'}</p> : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50"><tr>
                {columns.map((c) => <th key={c.key} scope="col" className={cn('px-5 py-3 text-xs font-semibold text-slate-500', num(c) ? 'text-right' : 'text-left')}>{c.label}</th>)}
                {total > 0 && <th scope="col" className="w-56 px-5 py-3 text-left text-xs font-semibold text-slate-500">Share</th>}
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {list.slice((cur - 1) * per, cur * per).map((r, i) => {
                  const share = total > 0 ? (Number(r[table.share!] ?? 0) / total) * 100 : 0;
                  return (
                    <tr key={i} className="hover:bg-slate-50/70">
                      {columns.map((c, k) => <td key={c.key} className={cn('px-5 py-3.5 text-sm', k === 0 ? 'font-semibold text-slate-900' : 'text-slate-700', num(c) && 'text-right tabular-nums')}>{c.kind === 'cents' && typeof r[c.key] === 'number' ? usd(r[c.key] as number) : cellText(c.kind, r[c.key]) || '—'}</td>)}
                      {total > 0 && <td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className="w-14 text-xs tabular-nums text-slate-600">{share.toFixed(1)}%</span><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-cyan-500 transition-all duration-700" style={{ width: `${share}%` }} /></span></div></td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
            <p>Showing {(cur - 1) * per + 1}–{Math.min(cur * per, list.length)} of {list.length}</p>
            <div className="flex items-center gap-2">
              <Select aria-label="Rows per page" value={String(per)} onChange={(e) => setPer(Number(e.target.value))} className="h-9 w-24 rounded-full border border-slate-200 bg-white px-3 text-sm">{[10, 25, 50, 100].map((v) => <option key={v} value={String(v)}>{v}</option>)}</Select>
              <button type="button" aria-label="Previous page" disabled={cur <= 1} onClick={() => setPage(cur - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 disabled:opacity-40"><ChevronLeft aria-hidden="true" className="h-4 w-4" /></button>
              <span>{cur} / {pages}</span>
              <button type="button" aria-label="Next page" disabled={cur >= pages} onClick={() => setPage(cur + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 disabled:opacity-40"><ChevronRight aria-hidden="true" className="h-4 w-4" /></button>
            </div>
          </footer>
        </>
      )}
    </section>
  );
}

function Overview({ data, orgs }: { data: ReportDashboard; orgs: readonly Record<string, unknown>[] }) {
  const { current: c, previous: p } = data;
  const top = orgs.slice(0, 5).map((r) => ({ name: String(r.organization_name), cents: Number(r.total_cents) }));
  const max = Math.max(1, ...top.map((o) => o.cents));
  const cats = data.categories.slice(0, 4).map((x) => ({ label: pretty(x.category), cents: x.total_cents }));
  const rest = data.categories.slice(4).reduce((s, x) => s + x.total_cents, 0);
  const slices = [...cats, ...(rest ? [{ label: 'Other', cents: rest }] : [])].map((s, i) => ({ ...s, color: COLORS[i]! }));
  const productTotal = slices.reduce((s, x) => s + x.cents, 0);
  const cards = [
    { label: 'Total sales', value: c.sales_cents, before: p.sales_cents, kind: 'money' as const },
    { label: 'Orders', value: c.orders, before: p.orders, kind: 'int' as const },
    { label: 'Cancelled orders', value: c.cancelled, before: p.cancelled, kind: 'int' as const },
    { label: 'Commission accrued', value: c.accrued_cents, before: p.accrued_cents, kind: 'money' as const },
  ];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((k) => (
          <div key={k.label} className={cn(panel, 'px-5 py-4 transition-transform hover:-translate-y-0.5')}>
            <p className="text-xs text-slate-500">{k.label}</p>
            <p className="font-portal-heading text-2xl font-extrabold text-slate-900"><CountUp value={k.value} kind={k.kind} /></p>
            <Delta now={k.value} before={k.before} />
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <section className={cn(panel, 'p-5')}><h2 className="mb-3 font-portal-heading text-base font-bold text-slate-900">Sales trend</h2><SalesChart points={data.daily} /></section>
        <section className={cn(panel, 'p-5')}>
          <h2 className="mb-3 font-portal-heading text-base font-bold text-slate-900">Top organizations</h2>
          {top.length === 0 ? <p className="text-sm text-slate-500">No sales in this period.</p> : (
            <ul className="space-y-3">
              {top.map((o) => (
                <li key={o.name}>
                  <div className="flex justify-between gap-3 text-sm"><span className="truncate text-slate-700">{o.name}</span><span className="font-semibold tabular-nums text-slate-900">{usd(o.cents)}</span></div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100"><motion.div className="h-full rounded-full bg-cyan-500" initial={{ width: 0 }} animate={{ width: `${(o.cents / max) * 100}%` }} transition={{ duration: 0.8 }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className={cn(panel, 'p-5')}>
          <h2 className="mb-3 font-portal-heading text-base font-bold text-slate-900">Product sales by category</h2>
          {productTotal === 0 ? <p className="text-sm text-slate-500">No sales in this period.</p> : (
            <div className="flex flex-wrap items-center gap-4">
              <AgingDonut slices={slices} centre={usd(productTotal)} caption="Products" />
              <ul className="min-w-[140px] flex-1 space-y-1.5 text-xs">
                {slices.map((s) => <li key={s.label} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} /><span className="mr-auto text-slate-600">{s.label}</span><span className="font-semibold text-slate-900">{((s.cents / productTotal) * 100).toFixed(1)}%</span></li>)}
              </ul>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export function ReportsBoard({ tabs, tab, from, to, today, usesPeriod, data, orgs, table }: {
  tabs: readonly ReportTab[]; tab: string; from: string; to: string; today: string; usesPeriod: boolean; data: ReportDashboard | null; orgs: readonly Record<string, unknown>[]; table: ReportTable | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const href = (id: string, f = from, t = to) => `${pathname}?tab=${id}&from=${f}&to=${t}`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Report" className="flex flex-wrap gap-x-1 border-b border-slate-200">
          {tabs.map((t) => <Link key={t.id} href={href(t.id)} scroll={false} aria-current={tab === t.id ? 'page' : undefined} className={cn('border-b-2 px-3.5 py-3 text-sm font-medium transition-colors', tab === t.id ? 'border-cyan-500 text-cyan-700' : 'border-transparent text-slate-600 hover:text-slate-900')}>{t.label}</Link>)}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          {usesPeriod ? <DateRangeControls from={from} to={to} today={today} onChange={(f, t) => router.push(f && t ? href(tab, f, t) : `${pathname}?tab=${tab}`, { scroll: false })} />
            : <span className="rounded-full bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-600">Position as of now</span>}
          {tab === 'overview' && data && (
            <form action={sendReportSummaryAction}>
              <input type="hidden" name="from" value={from} /><input type="hidden" name="to" value={to} />
              <button type="submit" className={quiet}><Mail aria-hidden="true" className="h-4 w-4" />E-mail me this summary</button>
            </form>
          )}
        </div>
      </div>
      {tab === 'overview' && data && <Overview data={data} orgs={orgs} />}
      {table && <Table key={table.file} table={table} />}
    </div>
  );
}
