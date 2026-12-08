'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Building2, Check, CheckCircle2, ChevronLeft, ChevronRight, Copy, Download, KeyRound, MoreHorizontal, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';
import { adminRevokeKeyAction, adminWebhookActiveAction } from '@/app/(portal)/hq-x7k4/integrations-actions';
import type { AdminApiKeyRow, AdminConnectionRow, AdminEndpointRow, DeliveryFailure } from '@/lib/portal/integrations/server';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { CopyButton } from './copy-button';
import { DialogButton } from './dialog-button';

const PAGE = 10;
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
type Tab = 'overview' | 'keys' | 'webhooks' | 'connections' | 'deliveries';
const METHOD: Record<string, string> = { api: 'API', woocommerce: 'WooCommerce', shopify: 'Shopify', manual: 'Manual' };
const CONNECTION: Record<string, readonly [string, string]> = { draft: ['Draft', 'bg-slate-100 text-slate-600'], submitted: ['Waiting for review', 'bg-amber-100 text-amber-700'], verified: ['Verified', 'bg-emerald-100 text-emerald-700'], rejected: ['Rejected', 'bg-rose-100 text-rose-700'] };
const NOT_LOADED = 'Could not load this. Run the latest SQL migration (20261207001400) and refresh.';

/** Tabs of the integrations screen. The overview shows delivery status and keys; the other tabs focus on one of them. */
export function IntegrationsBoard({ keys, failures, canRevoke, delivery, endpoints, connections }: { endpoints: readonly AdminEndpointRow[] | null; connections: readonly AdminConnectionRow[] | null; keys: readonly AdminApiKeyRow[]; failures: readonly DeliveryFailure[]; canRevoke: boolean; delivery: ReactNode }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>('overview');
  const [q, setQ] = useState('');
  const [env, setEnv] = useState<'all' | 'live' | 'test'>('all');
  const [state, setState] = useState<'all' | 'active' | 'revoked'>('all');
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);
  useEffect(() => setPage(1), [q, env, state]);

  const needle = q.trim().toLowerCase();
  const list = keys.filter((k) => (env === 'all' || k.environment === env) && (state === 'all' || (state === 'revoked') === !!k.revoked_at)
    && (!needle || [k.name, k.prefix, k.organization_name, k.organization_code].some((v) => v.toLowerCase().includes(needle))));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);

  const exportCsv = () => {
    const esc = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const rows = [['Organization', 'Code', 'Key name', 'Prefix', 'Environment', 'Created', 'Last used', 'Status'],
      ...list.map((k) => [k.organization_name, k.organization_code, k.name, k.prefix, k.environment, k.created_at.slice(0, 10), k.last_used_at?.slice(0, 10) ?? '', k.revoked_at ? 'Revoked' : 'Active'])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'api-keys.csv' });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const seg = <T extends string>(label: string, value: T, set: (v: T) => void, options: readonly (readonly [T, string])[]) => (
    <div role="group" aria-label={label} className="flex rounded-full bg-slate-100 p-1">
      {options.map(([id, text]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => set(id)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all', value === id ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600')}>{text}</button>)}
    </div>
  );

  const keysCard = (
    <section className={panel}>
      <div className="flex flex-wrap items-center gap-3 p-5">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><KeyRound aria-hidden="true" className="h-6 w-6" /></span>
        <div className="mr-auto"><h2 className="font-portal-heading text-lg font-bold text-slate-900">API keys (all organizations)</h2><p className="text-sm text-slate-500">Customers create their own keys. You can revoke any of them.</p></div>
        <button type="button" onClick={exportCsv} disabled={list.length === 0} className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export</button>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-5 pb-4">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search keys</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search organization, key name or prefix..." className="h-10 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
        </label>
        {seg('Environment', env, setEnv, [['all', 'All'], ['live', 'Live'], ['test', 'Test']])}
        {seg('Status', state, setState, [['all', 'All'], ['active', 'Active'], ['revoked', 'Revoked']])}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] whitespace-nowrap text-left text-sm">
          <caption className="sr-only">API keys</caption>
          <thead><tr className="border-y border-slate-100 text-slate-500">
            <th scope="col" className="px-5 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Key name</th><th scope="col" className="px-3 py-3 font-semibold">API key (prefix)</th><th scope="col" className="px-3 py-3 font-semibold">Environment</th>
            <th scope="col" className="px-3 py-3 font-semibold">Created</th><th scope="col" className="px-3 py-3 font-semibold">Last used</th><th scope="col" className="px-3 py-3 font-semibold">Status</th><th scope="col" className="px-5 py-3 text-right font-semibold">Actions</th>
          </tr></thead>
          <tbody>
            {list.slice((cur - 1) * PAGE, cur * PAGE).map((k) => (
              <motion.tr key={k.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40', k.revoked_at && 'text-slate-400')}>
                <td className="max-w-[16rem] truncate px-5 py-4 font-semibold text-slate-900" title={k.organization_name}>{k.organization_name}<p className="text-xs font-normal text-slate-500">{k.organization_code}</p></td>
                <td className="max-w-[14rem] truncate px-3 py-4 text-slate-800" title={k.name}>{k.name}</td>
                <td className="px-3 py-3"><span className="inline-flex items-center gap-2"><code className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-700">{k.prefix}…</code><CopyButton text={k.prefix} label={`Copy prefix of ${k.name}`} /></span></td>
                <td className="px-3 py-3"><span className={cn('rounded-full px-3 py-1 text-xs font-semibold', k.environment === 'live' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700')}>{k.environment === 'live' ? 'Live' : 'Test'}</span></td>
                <td className="px-3 py-3 tabular-nums text-slate-700">{k.created_at.slice(0, 10)}</td>
                <td className="px-3 py-3 tabular-nums text-slate-700">{k.last_used_at?.slice(0, 10) ?? 'Never used'}</td>
                <td className="px-3 py-3"><span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', k.revoked_at ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-700')}>{k.revoked_at ? 'Revoked' : 'Active'}</span></td>
                <td className="px-5 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {canRevoke && !k.revoked_at && (
                      <DialogButton label="Revoke" icon={<Trash2 aria-hidden="true" className="h-4 w-4" />} title={`Revoke ${k.name}?`} description={`${k.organization_name}'s integration using ${k.prefix}… stops working immediately. This cannot be undone. The owners are emailed.`} className="rounded-full border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-600">
                        <form action={adminRevokeKeyAction}><input type="hidden" name="id" value={k.id} /><button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Revoke key</button></form>
                      </DialogButton>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${k.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-cyan-300 hover:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${k.organization_id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); void navigator.clipboard?.writeText(k.prefix).then(() => { setCopied(k.id); setTimeout(() => setCopied(null), 1600); }).catch(() => undefined); }}>{copied === k.id ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copied === k.id ? 'Copied' : 'Copy key prefix'}</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="px-6 py-12 text-center text-sm text-slate-500">{keys.length === 0 ? 'No API keys yet.' : 'No keys match these filters.'}</p>}
      </div>
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-end gap-2 border-t border-slate-100 px-5 py-3">
          <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          <span className="text-sm text-slate-600">Page {cur} of {pages}</span>
          <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </nav>
      )}
    </section>
  );

  const failuresCard = (
    <section className={cn(panel, 'p-5')}>
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">Recent failed deliveries</h2>
      {failures.length === 0 ? (
        <p className="flex items-center gap-2 py-6 text-sm text-slate-500"><CheckCircle2 aria-hidden="true" className="h-5 w-5 text-emerald-500" />No failed deliveries.</p>
      ) : (
        <ul className="mt-2 divide-y divide-slate-100 text-sm">
          {failures.map((f) => (
            <li key={f.id} className="flex gap-3 py-3">
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <div className="min-w-0"><p className="font-semibold text-slate-900">{f.organization_name} · {f.event_type}</p><p className="break-all text-xs text-slate-600">{f.url}</p><p className="text-xs text-slate-500">{f.created_at.slice(0, 16).replace('T', ' ')} UTC · {f.attempts} attempts{f.last_http_status ? ` · HTTP ${f.last_http_status}` : ''}{f.last_error ? ` · ${f.last_error}` : ''}</p></div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const webhooksCard = (
    <section className={cn(panel, 'p-5')}>
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">Customer webhooks</h2>
      <p className="text-sm text-slate-500">Customers add these. Switch one off if it keeps failing; its owner can switch it back on.</p>
      {endpoints === null && <p role="alert" className="py-6 text-sm text-rose-600">{NOT_LOADED}</p>}
      {endpoints?.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No webhook endpoints yet.</p>}
      <ul className="mt-2 divide-y divide-slate-100">
        {endpoints?.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 py-3.5">
            <div className="min-w-0 flex-1">
              <Link href={`/hq-x7k4/organizations/${e.organization_id}`} className="text-sm font-semibold text-slate-900 hover:text-cyan-700">{e.organization_name}</Link>
              <p className="flex items-center gap-2 text-xs text-slate-600"><code className="break-all">{e.url}</code><CopyButton text={e.url} label="Copy endpoint address" /></p>
              <p className="text-xs text-slate-500">{e.events.join(', ')} · {e.delivered} delivered · {e.pending} pending · <span className={cn(e.failed > 0 && 'font-semibold text-rose-600')}>{e.failed} failed</span></p>
            </div>
            <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', e.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{e.active ? 'On' : 'Off'}</span>
            {canRevoke && (
              <DialogButton key={`${e.id}-${e.active}`} label={e.active ? 'Switch off' : 'Switch on'} title={`Switch ${e.active ? 'off' : 'on'} this webhook?`} description={e.active ? `${e.organization_name} stops receiving events at this address. The owners are emailed.` : `${e.organization_name} receives events at this address again. The owners are emailed.`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700">
                <form action={adminWebhookActiveAction}><input type="hidden" name="id" value={e.id} /><input type="hidden" name="active" value={String(!e.active)} /><button type="submit" className={cn('w-full rounded-full px-5 py-2.5 text-sm font-semibold text-white', e.active ? 'bg-rose-600 hover:bg-rose-700' : 'bg-cyan-600 hover:bg-cyan-700')}>{e.active ? 'Switch off' : 'Switch on'}</button></form>
              </DialogButton>
            )}
          </li>
        ))}
      </ul>
    </section>
  );

  const connectionsCard = (
    <section className={cn(panel, 'p-5')}>
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">Store connections</h2>
      <p className="text-sm text-slate-500">How each customer sends orders. Verify or reject them in fulfillment onboarding.</p>
      {connections === null && <p role="alert" className="py-6 text-sm text-rose-600">{NOT_LOADED}</p>}
      {connections?.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No store connections yet.</p>}
      <ul className="mt-2 divide-y divide-slate-100">
        {connections?.map((c) => {
          const [label, tone] = CONNECTION[c.status] ?? [c.status, 'bg-slate-100 text-slate-600'];
          return (
            <li key={c.organization_id} className="flex flex-wrap items-center gap-3 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{c.organization_name} <span className="font-normal text-slate-500">· {METHOD[c.method] ?? c.method}</span></p>
                {c.store_url && <p className="break-all text-xs text-slate-600">{c.store_url}</p>}
                <p className="text-xs text-slate-500">Updated {c.updated_at.slice(0, 10)}{c.webhook_url ? ` · webhook ${c.webhook_url}` : ''}{c.notes ? ` · ${c.notes}` : ''}</p>
                {c.status === 'rejected' && c.review_reason && <p className="text-xs text-rose-600">{c.review_reason}</p>}
              </div>
              <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', tone)}>{label}</span>
              <Link href={`/hq-x7k4/fulfillment/${c.organization_id}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700">Open onboarding</Link>
            </li>
          );
        })}
      </ul>
    </section>
  );

  const tabs: readonly (readonly [Tab, string])[] = [['overview', 'Overview'], ['keys', `API keys (${keys.length})`], ['webhooks', `Webhooks${endpoints ? ` (${endpoints.length})` : ''}`], ['connections', `Store connections${connections ? ` (${connections.length})` : ''}`], ['deliveries', 'Failed deliveries']];
  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Integration sections" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {tabs.map(([id, text]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('relative px-4 py-3 text-sm font-medium transition-colors', tab === id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {text}{tab === id && <motion.span layoutId={reduce ? undefined : 'int-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" />}
          </button>
        ))}
      </div>
      {/* the delivery panel stays mounted so a worker credential shown once is not lost by switching tabs */}
      <div className={tab === 'overview' ? '' : 'hidden'}>{delivery}</div>
      {(tab === 'overview' || tab === 'keys') && keysCard}
      {tab === 'webhooks' && webhooksCard}
      {tab === 'connections' && connectionsCard}
      {tab === 'deliveries' && failuresCard}
    </div>
  );
}
