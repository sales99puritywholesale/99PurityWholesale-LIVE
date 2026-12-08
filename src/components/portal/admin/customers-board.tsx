'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Building2, ChevronLeft, ChevronRight, Copy, Crown, Download, Info, Mail, MoreHorizontal, Search, UserMinus, UserPlus, User } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { memberAddAction, memberSetAction } from '@/app/(portal)/hq-x7k4/ops-actions';
import type { CustomerRow } from '@/lib/portal/admin-ops/server';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Select } from '../ui/select';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const quiet = 'inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40';
const primary = 'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const key = (c: CustomerRow) => `${c.user_id}-${c.organization_id}`;
type Org = { id: string; name: string; code: string };
type Pending = { kind: 'add' } | { kind: 'role' | 'remove'; row: CustomerRow } | null;

export function CustomersBoard({ customers, orgs, showPhone, capped, query }: { customers: readonly CustomerRow[]; orgs: readonly Org[]; showPhone: boolean; capped: boolean; query: string }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [role, setRole] = useState<'all' | 'owner' | 'member'>('all');
  const [org, setOrg] = useState('');
  const [per, setPer] = useState(25);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [pending, setPending] = useState<Pending>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => setPage(1), [q, role, org, per]);
  useEffect(() => { setPending(null); setPicked(new Set()); }, [customers]);

  const needle = q.trim().toLowerCase();
  const list = customers.filter((c) => (role === 'all' || c.role === role) && (!org || c.organization_id === org)
    && (!needle || [c.email ?? '', c.name ?? '', c.organization_name, c.organization_code].some((v) => v.toLowerCase().includes(needle))));
  const pages = Math.max(1, Math.ceil(list.length / per));
  const cur = Math.min(page, pages);
  const rows = list.slice((cur - 1) * per, cur * per);
  const selected = customers.filter((c) => picked.has(key(c)));
  const allOnPage = rows.length > 0 && rows.every((c) => picked.has(key(c)));
  const withCustomers = [...new Map(customers.map((c) => [c.organization_id, c.organization_name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const copy = (emails: readonly (string | null)[]) => void navigator.clipboard?.writeText([...new Set(emails.filter(Boolean))].join(', ')).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => undefined);

  const exportCsv = () => {
    const esc = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const out = [['email', 'name', ...(showPhone ? ['phone'] : []), 'organization', 'code', 'role', 'joined'],
      ...(selected.length ? selected : list).map((c) => [c.email ?? '', c.name ?? '', ...(showPhone ? [c.phone ?? ''] : []), c.organization_name, c.organization_code, c.role, c.joined.slice(0, 10)])];
    const url = URL.createObjectURL(new Blob([out.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'customers.csv' });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {/* filters what is on screen; pressing Enter searches the database (each database search is audit logged) */}
        <form method="get" className="relative min-w-[260px] flex-1">
          <label><span className="sr-only">Search customers</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input name="q" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} placeholder="Search e-mail, name or organization..." className={cn(input, 'rounded-full pl-11')} />
          </label>
        </form>
        <div role="group" aria-label="Role" className="flex rounded-full bg-slate-100 p-1">
          {([['all', 'All'], ['owner', 'Owners'], ['member', 'Members']] as const).map(([id, text]) => <button key={id} type="button" aria-pressed={role === id} onClick={() => setRole(id)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all', role === id ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600')}>{text}</button>)}
        </div>
        <Select aria-label="Organization" value={org} onChange={(e) => setOrg(e.target.value)} className="h-11 w-56 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700">
          <option value="">All organizations</option>
          {withCustomers.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </Select>
        <button type="button" onClick={exportCsv} disabled={list.length === 0} className={quiet}><Download aria-hidden="true" className="h-4 w-4" />Export</button>
        {orgs.length > 0 && <button type="button" onClick={() => setPending({ kind: 'add' })} className={primary}><UserPlus aria-hidden="true" className="h-4 w-4" />Add customer</button>}
      </div>

      <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-cyan-50 px-4 py-3 text-sm text-cyan-900">
        <Info aria-hidden="true" className="h-4 w-4 shrink-0" />Viewing this list is recorded in the audit log.
        {capped && <span>Only the first 200 are shown; press Enter in the search box to search everyone.</span>}
        {query && <span>Showing results for “{query}”. <Link href="/hq-x7k4/customers" className="font-semibold underline">Show all</Link></span>}
      </p>

      {selected.length > 0 && (
        <motion.div initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-sm">
          <p className="mr-auto text-sm font-semibold text-slate-900">{selected.length} selected</p>
          <button type="button" onClick={() => copy(selected.map((c) => c.email))} className={quiet}><Copy aria-hidden="true" className="h-4 w-4" />{copied ? 'Copied' : 'Copy e-mails'}</button>
          <button type="button" onClick={exportCsv} className={quiet}><Download aria-hidden="true" className="h-4 w-4" />Export selected</button>
          <button type="button" onClick={() => setPicked(new Set())} className="text-sm font-semibold text-slate-500 hover:text-slate-800">Clear</button>
        </motion.div>
      )}

      <section className={panel}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <caption className="sr-only">Customers</caption>
            <thead><tr className="border-b border-slate-100 text-slate-500">
              <th scope="col" className="w-10 px-5 py-3.5"><input type="checkbox" aria-label="Select all on this page" checked={allOnPage} onChange={() => setPicked((s) => { const n = new Set(s); rows.forEach((c) => (allOnPage ? n.delete(key(c)) : n.add(key(c)))); return n; })} /></th>
              <th scope="col" className="px-3 py-3.5 font-semibold">Customer</th>
              {showPhone && <th scope="col" className="px-3 py-3.5 font-semibold">Phone</th>}
              <th scope="col" className="px-3 py-3.5 font-semibold">Organization</th><th scope="col" className="px-3 py-3.5 font-semibold">Role</th><th scope="col" className="px-3 py-3.5 font-semibold">Joined</th><th scope="col" className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr></thead>
            <tbody>
              {rows.map((c) => (
                <motion.tr key={key(c)} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/30', picked.has(key(c)) && 'bg-cyan-50/50')}>
                  <td className="px-5 py-3.5"><input type="checkbox" aria-label={`Select ${c.email}`} checked={picked.has(key(c))} onChange={() => setPicked((s) => { const n = new Set(s); if (!n.delete(key(c))) n.add(key(c)); return n; })} /></td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-sky-500 text-sm font-bold uppercase text-white">{(c.name || c.email || '?')[0]}</span>
                      <div><p className="font-semibold text-slate-900">{c.name || c.email || '–'}</p>{c.name && <p className="text-xs text-slate-500">{c.email}</p>}</div>
                    </div>
                  </td>
                  {showPhone && <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">{c.phone || '–'}</td>}
                  <td className="px-3 py-3.5"><Link href={`/hq-x7k4/organizations/${c.organization_id}`} className="font-medium text-slate-800 hover:text-cyan-700">{c.organization_name}</Link><p className="text-xs text-slate-500">{c.organization_code}</p></td>
                  <td className="px-3 py-3.5"><span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', c.role === 'owner' ? 'bg-amber-100 text-amber-800' : 'bg-sky-100 text-sky-700')}>{c.role === 'owner' ? <Crown aria-hidden="true" className="h-3.5 w-3.5" /> : <User aria-hidden="true" className="h-3.5 w-3.5" />}{c.role === 'owner' ? 'Owner' : 'Member'}</span></td>
                  <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-slate-700">{c.joined.slice(0, 10)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><button type="button" aria-label={`Actions for ${c.email}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-cyan-300 hover:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${c.organization_id}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
                        {c.email && <DropdownMenuItem asChild><a href={`mailto:${c.email}`}><Mail aria-hidden="true" />Write an e-mail</a></DropdownMenuItem>}
                        <DropdownMenuItem onSelect={() => copy([c.email])}><Copy aria-hidden="true" />Copy e-mail address</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => setPending({ kind: 'role', row: c })}><Crown aria-hidden="true" />{c.role === 'owner' ? 'Make member' : 'Make owner'}</DropdownMenuItem>
                        <DropdownMenuItem destructive onSelect={() => setPending({ kind: 'remove', row: c })}><UserMinus aria-hidden="true" />Remove access</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{customers.length === 0 && !query ? 'Customer users appear here once they belong to an organization.' : 'Nobody matches.'}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-600">
          <p className="mr-auto">Showing {list.length === 0 ? 0 : (cur - 1) * per + 1}–{Math.min(cur * per, list.length)} of {list.length}</p>
          <span>Rows per page</span>
          <Select aria-label="Rows per page" value={per} onChange={(e) => setPer(Number(e.target.value))} className="h-9 w-20 rounded-lg border border-slate-200 bg-white px-3 text-sm">{[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}</Select>
          <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          <span>Page {cur} of {pages}</span>
          <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </section>

      <Dialog open={pending !== null} onOpenChange={(o) => { if (!o) setPending(null); }}>
        {pending && (
          <DialogContent className="max-w-lg">
            {pending.kind === 'add' ? (
              <>
                <DialogHeader><DialogTitle>Add customer</DialogTitle><DialogDescription>Gives a confirmed account access to an organization. They are emailed once added.</DialogDescription></DialogHeader>
                <form action={memberAddAction} className="space-y-3">
                  <input type="hidden" name="from" value="customers" />
                  <label className="block"><span className={lab}>Organization</span><Select name="organizationId" required defaultValue="" className={input}><option value="" disabled>Choose...</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.code})</option>)}</Select></label>
                  <label className="block"><span className={lab}>Email</span><input name="email" type="email" required maxLength={254} className={input} /></label>
                  <label className="block"><span className={lab}>Role</span><Select name="role" defaultValue="member" className={input}><option value="member">Member</option><option value="owner">Owner</option></Select></label>
                  <button type="submit" className={cn(primary, 'w-full')}>Add customer</button>
                </form>
              </>
            ) : (
              <>
                <DialogHeader>
                  <DialogTitle>{pending.kind === 'remove' ? 'Remove access?' : pending.row.role === 'owner' ? 'Make member?' : 'Make owner?'}</DialogTitle>
                  <DialogDescription>{pending.kind === 'remove' ? `${pending.row.email} will no longer have access to ${pending.row.organization_name}.` : pending.row.role === 'owner' ? `${pending.row.email} will no longer be able to manage ${pending.row.organization_name}.` : `${pending.row.email} will be able to manage ${pending.row.organization_name}.`} They are emailed. The last owner cannot be removed or demoted.</DialogDescription>
                </DialogHeader>
                <form action={memberSetAction}>
                  <input type="hidden" name="from" value="customers" /><input type="hidden" name="organizationId" value={pending.row.organization_id} /><input type="hidden" name="userId" value={pending.row.user_id} />
                  <input type="hidden" name="action" value={pending.kind === 'remove' ? 'remove' : 'set_role'} />
                  {pending.kind === 'role' && <input type="hidden" name="role" value={pending.row.role === 'owner' ? 'member' : 'owner'} />}
                  <button type="submit" className={cn('w-full rounded-full px-5 py-2.5 text-sm font-semibold text-white', pending.kind === 'remove' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-cyan-600 hover:bg-cyan-700')}>{pending.kind === 'remove' ? 'Remove access' : 'Change role'}</button>
                </form>
              </>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
