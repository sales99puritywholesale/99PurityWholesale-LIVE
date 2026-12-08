'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, Download, KeyRound, Mail, Package, RefreshCw, Search, Settings2, ShieldCheck, UserRound, Users, Wallet } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Fragment, useEffect, useState, useTransition } from 'react';
import { cn } from '@/lib/portal/utils';
import type { AuditRow } from '@/lib/portal/admin-ops/server';
import { Select } from '../ui/select';
import { CopyButton } from './copy-button';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const pill = 'h-11 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700';
const quiet = 'inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40';
const OUTCOME: Record<string, readonly [string, string]> = { success: ['Success', 'bg-emerald-100 text-emerald-700'], denied: ['Denied', 'bg-amber-100 text-amber-700'], failed: ['Failed', 'bg-rose-100 text-rose-700'] };
const words = (v: string) => v.replace(/_/g, ' ');
const when = (iso: string) => iso.slice(0, 19).replace('T', ' ');
const actor = (e: AuditRow) => e.actor_email ?? (e.actor_kind === 'organization_user' ? 'Customer' : e.actor_kind === 'system' ? 'System' : `Staff${e.actor_roles.length ? ` (${e.actor_roles.join(', ')})` : ''}`);
const iconFor = (action: string) => (/profiles|member|staff\.staff/.test(action) ? Users : /mail|outbox|template|notif/.test(action) ? Mail : /key|token|webhook|api\./.test(action) ? KeyRound : /payment|invoice|commission|fee/.test(action) ? Wallet : /order|inventory|product|variant|catalog|receipt/.test(action) ? Package : /setting|flag/.test(action) ? Settings2 : ShieldCheck);

export function AuditBoard({ events, today }: { events: readonly AuditRow[]; today: string }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const [refreshing, start] = useTransition();
  const [days, setDays] = useState('');
  const [who, setWho] = useState('');
  const [resource, setResource] = useState('');
  const [result, setResult] = useState('');
  const [q, setQ] = useState('');
  const [per, setPer] = useState(25);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const [oldest, setOldest] = useState(false);
  useEffect(() => setPage(1), [days, who, resource, result, q, per, events]);

  const since = days === '' ? '' : new Date(Date.parse(`${today}T00:00:00Z`) - (Number(days) - 1) * 86_400_000).toISOString().slice(0, 10);
  const needle = q.trim().toLowerCase();
  const matched = events.filter((e) => (!since || e.occurred_at.slice(0, 10) >= since) && (!who || actor(e) === who) && (!resource || e.subject_type === resource) && (!result || e.outcome === result)
    && (!needle || [e.action, e.subject_type ?? '', e.subject_id ?? '', e.organization_name ?? '', actor(e), JSON.stringify(e.detail)].some((v) => v.toLowerCase().includes(needle))));
  const list = oldest ? [...matched].reverse() : matched;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const cur = Math.min(page, pages);
  const actors = [...new Set(events.map(actor))].sort();
  const resources = [...new Set(events.flatMap((e) => (e.subject_type ? [e.subject_type] : [])))].sort();

  const exportCsv = () => {
    const esc = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const out = [['time_utc', 'event', 'result', 'actor', 'actor_kind', 'organization', 'resource', 'resource_id', 'details'],
      ...list.map((e) => [when(e.occurred_at), e.action, e.outcome, actor(e), e.actor_kind, e.organization_name ?? '', e.subject_type ?? '', e.subject_id ?? '', JSON.stringify(e.detail)])];
    const url = URL.createObjectURL(new Blob([out.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `audit-${today}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select aria-label="Period" value={days} onChange={(e) => setDays(e.target.value)} className={cn(pill, 'w-40')}><option value="">All dates</option><option value="1">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></Select>
        <Select aria-label="Actor" value={who} onChange={(e) => setWho(e.target.value)} className={cn(pill, 'w-52')}><option value="">All actors</option>{actors.map((a) => <option key={a} value={a}>{a}</option>)}</Select>
        <Select aria-label="Resource" value={resource} onChange={(e) => setResource(e.target.value)} className={cn(pill, 'w-44')}><option value="">All resources</option>{resources.map((r) => <option key={r} value={r}>{words(r)}</option>)}</Select>
        <Select aria-label="Result" value={result} onChange={(e) => setResult(e.target.value)} className={cn(pill, 'w-36')}><option value="">All results</option>{Object.entries(OUTCOME).map(([id, [text]]) => <option key={id} value={id}>{text}</option>)}</Select>
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search events</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search event, resource or details..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
        </label>
      </div>

      <section className={panel}>
        <div className="flex flex-wrap items-center gap-3 p-5">
          <h2 className="mr-auto font-portal-heading text-lg font-bold text-slate-900">Latest {events.length} events <span className="text-sm font-normal text-slate-500">· times in UTC</span></h2>
          <button type="button" onClick={exportCsv} disabled={list.length === 0} className={quiet}><Download aria-hidden="true" className="h-4 w-4" />Export</button>
          <button type="button" onClick={() => start(() => router.refresh())} className={quiet}><RefreshCw aria-hidden="true" className={cn('h-4 w-4', refreshing && 'animate-spin')} />Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <caption className="sr-only">Audit events</caption>
            <thead><tr className="border-y border-slate-100 text-slate-500">
              <th scope="col" aria-sort={oldest ? 'ascending' : 'descending'} className="px-5 py-3 font-semibold"><button type="button" onClick={() => setOldest(!oldest)} className="inline-flex items-center gap-1 hover:text-slate-800">Date and time<ChevronDown aria-hidden="true" className={cn('h-4 w-4 transition-transform', oldest && 'rotate-180')} /></button></th>
              <th scope="col" className="px-3 py-3 font-semibold">Event</th><th scope="col" className="px-3 py-3 font-semibold">Result</th><th scope="col" className="px-3 py-3 font-semibold">Actor</th><th scope="col" className="px-3 py-3 font-semibold">Resource</th><th scope="col" className="px-3 py-3 font-semibold">Organization</th><th scope="col" className="px-5 py-3"><span className="sr-only">Details</span></th>
            </tr></thead>
            <tbody>
              {list.slice((cur - 1) * per, cur * per).map((e) => {
                const Icon = iconFor(e.action);
                const [text, tone] = OUTCOME[e.outcome] ?? [e.outcome, 'bg-slate-100 text-slate-600'];
                const shown = open === e.id;
                return (
                  <Fragment key={e.id}>
                    <motion.tr initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setOpen(shown ? null : e.id)} className={cn('cursor-pointer border-b border-slate-100 transition-colors hover:bg-cyan-50/30', shown && 'bg-cyan-50/50')}>
                      <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-slate-700">{when(e.occurred_at)}</td>
                      <td className="px-3 py-3.5"><span className="flex items-center gap-2 font-semibold text-slate-900"><Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-600" />{e.action}</span></td>
                      <td className="px-3 py-3.5"><span className={cn('rounded-full px-3 py-1 text-xs font-semibold', tone)}>{text}</span></td>
                      <td className="max-w-[16rem] px-3 py-3.5"><span className="flex items-center gap-2 text-slate-700" title={actor(e)}><UserRound aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{actor(e)}</span></span></td>
                      <td className="whitespace-nowrap px-3 py-3.5 capitalize text-slate-700">{e.subject_type ? words(e.subject_type) : '–'}</td>
                      <td className="px-3 py-3.5 text-slate-700">{e.organization_name ?? '–'}</td>
                      <td className="px-5 py-3.5 text-right"><button type="button" aria-expanded={shown} aria-label={`Details of ${e.action}`} onClick={(x) => { x.stopPropagation(); setOpen(shown ? null : e.id); }} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"><ChevronDown aria-hidden="true" className={cn('h-4 w-4 transition-transform', shown && 'rotate-180')} /></button></td>
                    </motion.tr>
                    {shown && (
                      <tr className="border-b border-slate-100 bg-slate-50/60">
                        <td colSpan={7} className="px-5 py-4">
                          <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
                            <div><dt className="text-xs font-semibold text-slate-500">Actor type</dt><dd className="text-slate-800">{words(e.actor_kind)}{e.actor_roles.length ? ` (${e.actor_roles.join(', ')})` : ''}</dd></div>
                            <div><dt className="text-xs font-semibold text-slate-500">Resource ID</dt><dd className="flex items-center gap-2 break-all font-portal-mono text-xs text-slate-800">{e.subject_id ?? '–'}{e.subject_id && <CopyButton text={e.subject_id} label="Copy resource ID" />}</dd></div>
                            {Object.entries(e.detail).map(([k, v]) => <div key={k}><dt className="text-xs font-semibold capitalize text-slate-500">{words(k)}</dt><dd className="break-all text-slate-800">{v === null ? '–' : typeof v === 'object' ? JSON.stringify(v) : String(v)}</dd></div>)}
                          </dl>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">No events match.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-600">
          <p className="mr-auto">Showing {list.length === 0 ? 0 : (cur - 1) * per + 1}–{Math.min(cur * per, list.length)} of {list.length} events</p>
          <span>Rows per page</span>
          <Select aria-label="Rows per page" value={per} onChange={(e) => setPer(Number(e.target.value))} className="h-9 w-20 rounded-lg border border-slate-200 bg-white px-3 text-sm">{[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</Select>
          <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          <span>Page {cur} of {pages}</span>
          <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </section>
    </div>
  );
}
