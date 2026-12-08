'use client';

import { Ban, CheckCircle2, Clock, Coins, Copy, CreditCard, Download, Link2, MoreHorizontal, Play, Plus, RotateCcw, SlidersHorizontal, UserPlus, Wallet } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';
import {
  accrueCommissionsAction, adjustCommissionAction, endReferralAction, enrollReferrerAction, linkReferralAction, payoutAction, savePlanAction, setPlanActiveAction,
} from '@/app/(portal)/hq-x7k4/aftersales-actions';
import { DEFAULT_HOLD_DAYS, MAX_HOLD_DAYS, PAYOUT_METHODS, formatRate, usd } from '@/lib/portal/aftersales/model';
import type { PlanRow, ReferralCodeRow } from '@/lib/portal/aftersales/server';
import type { LedgerRow } from '@/lib/portal/aftersales/ledger';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Select } from '../ui/select';
import { CountUp } from './motion';
import { DateField } from './date-range';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const quiet = 'inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40';
const primary = 'inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:opacity-40';
const th = 'px-5 py-3 text-left text-xs font-semibold text-slate-500';
const td = 'px-5 py-3.5 text-sm text-slate-700';

type Referral = { id: string; referrer_name: string; referred_name: string; status: 'active' | 'ended'; started_on: string };
type Payout = { id: string; organization_name: string; amount_cents: number; method: string; reference: string | null; paid_on: string };
type Org = { id: string; name: string; code: string };
type Props = {
  plans: readonly PlanRow[]; codes: readonly ReferralCodeRow[]; referrals: readonly Referral[]; payouts: readonly Payout[]; orgs: readonly Org[];
  ledger: { plans: readonly { id: string; created_at: string }[]; entries: readonly LedgerRow[] } | null; canWrite: boolean; today: string;
};
type Money = { kind: 'payout' | 'adjust'; org?: string; key: string };
type Pending = { kind: 'plan' } | { kind: 'enroll'; planId?: string } | { kind: 'link'; code?: string } | { kind: 'end'; row: Referral } | Money | null;
const TABS = [['overview', 'Overview'], ['plans', 'Plans'], ['orgs', 'Referring organizations'], ['links', 'Referral links'], ['payouts', 'Payouts'], ['ledger', 'Ledger']] as const;
type Tab = (typeof TABS)[number][0];

const Pill = ({ on, yes, no }: { on: boolean; yes: string; no: string }) => (
  <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', on ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{on ? yes : no}</span>
);
const Chip = ({ children }: { children: ReactNode }) => <span className="rounded-lg bg-cyan-50 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-700">{children}</span>;

function Stat({ icon, tone, cents, label }: { icon: ReactNode; tone: string; cents: number; label: string }) {
  return (
    <div className={cn(panel, 'flex items-center gap-4 px-5 py-4 transition-transform hover:-translate-y-0.5')}>
      <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', tone)}>{icon}</span>
      <div><p className="font-portal-heading text-2xl font-extrabold leading-tight text-slate-900"><CountUp value={cents} kind="money" /></p><p className="text-xs text-slate-500">{label}</p></div>
    </div>
  );
}

function Section({ title, hint, action, empty, head, children }: { title: string; hint: string; action?: ReactNode; empty: string | false; head: readonly string[]; children: ReactNode }) {
  return (
    <section className={cn(panel, 'overflow-hidden')}>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div><h2 className="font-portal-heading text-lg font-bold text-slate-900">{title}</h2><p className="text-xs text-slate-500">{hint}</p></div>
        {action}
      </header>
      {empty ? <p className="border-t border-slate-100 px-5 py-8 text-center text-sm text-slate-500">{empty}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr>{head.map((h, i) => <th key={h || i} scope="col" className={th}>{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">{children}</tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function RowMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={label} className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:border-cyan-300 hover:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></DropdownMenuTrigger>
      <DropdownMenuContent align="end">{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

function csv(name: string, rows: readonly (readonly (string | number)[])[]) {
  const esc = (v: string | number) => `"${(typeof v === 'string' && /^[=+\-@\t\r]/.test(v) && !/^-?\d+(\.\d+)?$/.test(v) ? `'${v}` : String(v)).replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

export function CommissionsBoard({ plans, codes, referrals, payouts, orgs, ledger, canWrite, today }: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [pending, setPending] = useState<Pending>(null);
  const [copied, setCopied] = useState('');
  // fresh data means an action finished
  useEffect(() => setPending(null), [plans, codes, referrals, payouts]);

  const sum = (f: (c: ReferralCodeRow) => number) => codes.reduce((n, c) => n + f(c), 0);
  const available = sum((c) => c.available_cents);
  const hold = sum((c) => c.pending_cents);
  const paid = sum((c) => c.paid_out_cents);
  const activePlans = plans.filter((p) => p.active);
  const enrolled = new Set(codes.map((c) => c.organization_id));
  const created = new Map(ledger?.plans.map((p) => [p.id, p.created_at.slice(0, 10)]) ?? []);
  const open = (kind: 'payout' | 'adjust', org?: string) => setPending({ kind, org, key: crypto.randomUUID() });
  const copy = (code: string) => void navigator.clipboard?.writeText(code).then(() => { setCopied(code); setTimeout(() => setCopied(''), 1600); }).catch(() => undefined);
  const show = (t: Tab) => tab === 'overview' || tab === t;
  const limit = <T,>(rows: readonly T[]) => (tab === 'overview' ? rows.slice(0, 5) : rows);
  const all = (t: Tab, n: number) => (tab === 'overview' && n > 5 ? <button type="button" onClick={() => setTab(t)} className="text-sm font-semibold text-cyan-700 hover:underline">View all {n}</button> : null);

  const exportLedger = () => csv(`commission-ledger-${today}.csv`, [
    ['date', 'organization', 'type', 'amount_usd', 'referred', 'invoice', 'base_usd', 'rate', 'payable_from', 'reason'],
    ...(ledger?.entries ?? []).map((e) => [e.created_at.slice(0, 10), e.organization_name, e.entry_type, (e.amount_cents / 100).toFixed(2), e.referred_name ?? '', e.invoice_number ?? '',
      e.base_cents === null ? '' : (e.base_cents / 100).toFixed(2), e.rate_bps === null ? '' : formatRate(e.rate_bps), e.available_at?.slice(0, 10) ?? '', e.reason ?? '']),
  ]);

  const activity = [
    ...(ledger?.entries ?? []).map((e) => ({
      at: e.created_at, key: e.id, title: e.entry_type === 'accrual' ? 'Commission accrued' : e.entry_type === 'payout' ? 'Payout recorded' : 'Balance adjusted',
      text: `${usd(e.amount_cents)} · ${e.organization_name}${e.invoice_number ? ` · ${e.invoice_number}` : ''}`, dot: e.entry_type === 'accrual' ? 'bg-emerald-500' : e.entry_type === 'payout' ? 'bg-cyan-500' : 'bg-amber-500',
    })),
    ...plans.filter((p) => created.has(p.id)).map((p) => ({ at: created.get(p.id)!, key: p.id, title: 'Plan created', text: `${p.name} · ${formatRate(p.rate_bps)}, ${p.hold_days} day hold`, dot: 'bg-sky-500' })),
    ...referrals.map((r) => ({ at: r.started_on, key: r.id, title: 'Referral linked', text: `${r.referred_name} referred by ${r.referrer_name}`, dot: 'bg-slate-400' })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Section" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {TABS.map(([id, text]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={cn('border-b-2 px-3.5 py-3 text-sm font-medium transition-colors', tab === id ? 'border-cyan-500 text-cyan-700' : 'border-transparent text-slate-600 hover:text-slate-900')}>{text}</button>)}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<Wallet aria-hidden="true" className="h-6 w-6" />} tone="bg-cyan-50 text-cyan-600" cents={available} label="Available to pay" />
        <Stat icon={<Clock aria-hidden="true" className="h-6 w-6" />} tone="bg-amber-100 text-amber-600" cents={hold} label="On hold (not yet payable)" />
        <Stat icon={<CheckCircle2 aria-hidden="true" className="h-6 w-6" />} tone="bg-emerald-100 text-emerald-600" cents={available + hold + paid} label="Total earned, after adjustments" />
        <Stat icon={<CreditCard aria-hidden="true" className="h-6 w-6" />} tone="bg-sky-100 text-sky-600" cents={paid} label="Total paid out" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {canWrite && <form action={accrueCommissionsAction}><button type="submit" className={primary}><Play aria-hidden="true" className="h-4 w-4" />Accrue from paid invoices</button></form>}
        {canWrite && <button type="button" disabled={codes.length === 0} onClick={() => open('payout')} className={quiet}><CreditCard aria-hidden="true" className="h-4 w-4" />Record payout</button>}
        {canWrite && <button type="button" disabled={codes.length === 0} onClick={() => open('adjust')} className={quiet}><SlidersHorizontal aria-hidden="true" className="h-4 w-4" />Adjust balance</button>}
        <button type="button" disabled={!ledger || ledger.entries.length === 0} onClick={exportLedger} className={quiet}><Download aria-hidden="true" className="h-4 w-4" />Export ledger</button>
        <p className="text-xs text-slate-500">Accrual is safe to repeat: each paid invoice earns once, on its wholesale lines only.</p>
      </div>

      {show('plans') && (
        <Section title="Commission plans" hint="Terms cannot be edited after creation. Create a new plan to change them." head={['Code', 'Name', 'Rate', 'Hold (days)', 'Enrolled', 'Status', 'Created', '']}
          empty={plans.length === 0 && 'No plans yet. Create one to enrol referring organizations.'}
          action={canWrite && <button type="button" onClick={() => setPending({ kind: 'plan' })} className={primary}><Plus aria-hidden="true" className="h-4 w-4" />Create plan</button>}>
          {plans.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/70">
              <td className={td}><Chip>{p.code}</Chip></td><td className={cn(td, 'font-semibold text-slate-900')}>{p.name}</td><td className={td}>{formatRate(p.rate_bps)}</td><td className={td}>{p.hold_days}</td>
              <td className={td}>{codes.filter((c) => c.plan_code === p.code).length}</td><td className={td}><Pill on={p.active} yes="Active" no="Retired" /></td><td className={td}>{created.get(p.id) ?? '—'}</td>
              <td className={cn(td, 'text-right')}>{canWrite && (
                <RowMenu label={`Actions for ${p.name}`}>
                  {p.active && <DropdownMenuItem onSelect={() => setPending({ kind: 'enroll', planId: p.id })}><UserPlus aria-hidden="true" className="mr-2 h-4 w-4" />Enrol an organization</DropdownMenuItem>}
                  <DropdownMenuItem onSelect={() => { const f = new FormData(); f.set('planId', p.id); f.set('active', p.active ? 'false' : 'true'); void setPlanActiveAction(f); }}>
                    {p.active ? <Ban aria-hidden="true" className="mr-2 h-4 w-4" /> : <RotateCcw aria-hidden="true" className="mr-2 h-4 w-4" />}{p.active ? 'Retire plan' : 'Reactivate plan'}
                  </DropdownMenuItem>
                </RowMenu>
              )}</td>
            </tr>
          ))}
        </Section>
      )}

      {show('orgs') && (
        <Section title="Referring organizations" hint="Enrolled in a plan. They get their referral code by e-mail when enrolled." head={['Organization', 'Plan', 'Referral code', 'Referrals', 'On hold', 'Available', 'Paid out', 'Status', '']}
          empty={codes.length === 0 && 'No organization is enrolled yet.'}
          action={<div className="flex items-center gap-3">{all('orgs', codes.length)}{canWrite && <button type="button" disabled={activePlans.length === 0} onClick={() => setPending({ kind: 'enroll' })} className={quiet}><UserPlus aria-hidden="true" className="h-4 w-4" />Enrol organization</button>}</div>}>
          {limit(codes).map((c) => (
            <tr key={c.id} className="hover:bg-slate-50/70">
              <td className={cn(td, 'font-semibold text-slate-900')}>{c.organization_name}</td><td className={td}><Chip>{c.plan_code}</Chip></td><td className={cn(td, 'font-mono')}>{c.code}</td><td className={td}>{c.referred_count}</td>
              <td className={td}>{usd(c.pending_cents)}</td><td className={cn(td, 'font-semibold text-slate-900')}>{usd(c.available_cents)}</td><td className={td}>{usd(c.paid_out_cents)}</td><td className={td}><Pill on={c.active} yes="Active" no="Inactive" /></td>
              <td className={cn(td, 'text-right')}>
                <RowMenu label={`Actions for ${c.organization_name}`}>
                  <DropdownMenuItem onSelect={() => copy(c.code)}><Copy aria-hidden="true" className="mr-2 h-4 w-4" />Copy referral code</DropdownMenuItem>
                  {canWrite && <DropdownMenuItem disabled={c.available_cents <= 0} onSelect={() => open('payout', c.organization_id)}><CreditCard aria-hidden="true" className="mr-2 h-4 w-4" />Record payout</DropdownMenuItem>}
                  {canWrite && <DropdownMenuItem onSelect={() => open('adjust', c.organization_id)}><SlidersHorizontal aria-hidden="true" className="mr-2 h-4 w-4" />Adjust balance</DropdownMenuItem>}
                  {canWrite && <DropdownMenuItem onSelect={() => setPending({ kind: 'link', code: c.code })}><Link2 aria-hidden="true" className="mr-2 h-4 w-4" />Link a referred organization</DropdownMenuItem>}
                </RowMenu>
              </td>
            </tr>
          ))}
        </Section>
      )}

      {show('links') && (
        <Section title="Referral links" hint="Which organization was referred by whom. Applicants give you the code." head={['Referred organization', 'Referred by', 'Since', 'Status', '']}
          empty={referrals.length === 0 && 'No referred organizations yet.'}
          action={<div className="flex items-center gap-3">{all('links', referrals.length)}{canWrite && <button type="button" disabled={codes.length === 0} onClick={() => setPending({ kind: 'link' })} className={quiet}><Plus aria-hidden="true" className="h-4 w-4" />Create link</button>}</div>}>
          {limit(referrals).map((r) => (
            <tr key={r.id} className="hover:bg-slate-50/70">
              <td className={cn(td, 'font-semibold text-slate-900')}>{r.referred_name}</td><td className={td}>{r.referrer_name}</td><td className={td}>{r.started_on}</td><td className={td}><Pill on={r.status === 'active'} yes="Active" no="Ended" /></td>
              <td className={cn(td, 'text-right')}>{canWrite && r.status === 'active' && <button type="button" onClick={() => setPending({ kind: 'end', row: r })} className="text-sm font-semibold text-slate-500 hover:text-rose-600">End</button>}</td>
            </tr>
          ))}
        </Section>
      )}

      {show('payouts') && (
        <Section title="Recent payouts" hint="Money is sent outside the platform and recorded here. The latest 30 are listed." head={['Date', 'Organization', 'Method', 'Reference', 'Amount']}
          empty={payouts.length === 0 && 'No payouts recorded yet.'} action={all('payouts', payouts.length)}>
          {limit(payouts).map((p) => (
            <tr key={p.id} className="hover:bg-slate-50/70">
              <td className={td}>{p.paid_on}</td><td className={cn(td, 'font-semibold text-slate-900')}>{p.organization_name}</td><td className={cn(td, 'capitalize')}>{p.method}</td><td className={td}>{p.reference ?? '—'}</td>
              <td className={cn(td, 'font-semibold text-slate-900')}>{usd(p.amount_cents)}</td>
            </tr>
          ))}
        </Section>
      )}

      {tab === 'ledger' && (
        <Section title="Ledger" hint="Every accrual, adjustment and payout. The latest 200 are listed; the export holds up to 2,000." head={['Date', 'Organization', 'Type', 'Detail', 'Amount']}
          empty={!ledger ? 'The ledger is not available yet.' : ledger.entries.length === 0 && 'Nothing in the ledger yet.'}>
          {ledger?.entries.slice(0, 200).map((e) => (
            <tr key={e.id} className="hover:bg-slate-50/70">
              <td className={td}>{e.created_at.slice(0, 10)}</td><td className={cn(td, 'font-semibold text-slate-900')}>{e.organization_name}</td><td className={cn(td, 'capitalize')}>{e.entry_type}</td>
              <td className={td}>{e.entry_type === 'accrual' ? `${e.invoice_number ?? ''} from ${e.referred_name ?? ''}, payable ${e.available_at?.slice(0, 10) ?? ''}` : e.reason ?? '—'}</td>
              <td className={cn(td, 'font-semibold', e.amount_cents < 0 ? 'text-rose-600' : 'text-slate-900')}>{usd(e.amount_cents)}</td>
            </tr>
          ))}
        </Section>
      )}

      {tab === 'overview' && activity.length > 0 && (
        <section className={cn(panel, 'px-5 py-4')}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Recent activity</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {activity.map((a) => (
              <li key={a.key} className="flex items-center gap-3 py-2.5">
                <span className={cn('h-2 w-2 shrink-0 rounded-full', a.dot)} />
                <p className="min-w-0 flex-1 text-sm text-slate-500"><span className="font-semibold text-slate-900">{a.title}</span> · {a.text}</p>
                <span className="text-xs text-slate-400">{a.at.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p role="status" className={copied ? 'fixed bottom-6 right-6 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg' : 'sr-only'}>{copied ? `Copied ${copied}` : ''}</p>

      <Dialog open={!!pending} onOpenChange={(o) => { if (!o) setPending(null); }}>
        <DialogContent className="max-w-lg">
          {pending?.kind === 'plan' && (
            <>
              <DialogHeader><DialogTitle>Create a commission plan</DialogTitle><DialogDescription>Terms cannot be edited later: accruals keep the rate they were made with.</DialogDescription></DialogHeader>
              <form action={savePlanAction} className="grid gap-3 sm:grid-cols-2">
                <label><span className={lab}>Code</span><input name="code" required maxLength={40} placeholder="standard_5" className={input} /></label>
                <label><span className={lab}>Name</span><input name="name" required maxLength={120} className={input} /></label>
                <label><span className={lab}>Rate (% of wholesale value)</span><input name="ratePercent" required inputMode="decimal" placeholder="5" className={input} /></label>
                <label><span className={lab}>Hold (days, up to {MAX_HOLD_DAYS})</span><input name="holdDays" inputMode="numeric" defaultValue={String(DEFAULT_HOLD_DAYS)} className={input} /></label>
                <button type="submit" className={cn(primary, 'h-11 sm:col-span-2')}>Create plan</button>
              </form>
            </>
          )}
          {pending?.kind === 'enroll' && (
            <>
              <DialogHeader><DialogTitle>Enrol an organization</DialogTitle><DialogDescription>A referral code is created and e-mailed to the organization.</DialogDescription></DialogHeader>
              <form action={enrollReferrerAction} className="space-y-3">
                <div><span className={lab}>Organization</span><Select name="organizationId" aria-label="Organization" required defaultValue="" className={input}><option value="" disabled>Choose...</option>{orgs.filter((o) => !enrolled.has(o.id)).map((o) => <option key={o.id} value={o.id}>{o.name} ({o.code})</option>)}</Select></div>
                <div><span className={lab}>Plan</span><Select name="planId" aria-label="Plan" required defaultValue={pending.planId ?? activePlans[0]?.id} className={input}>{activePlans.map((p) => <option key={p.id} value={p.id}>{p.name} ({formatRate(p.rate_bps)})</option>)}</Select></div>
                <button type="submit" className={cn(primary, 'h-11 w-full')}>Create referral code</button>
              </form>
            </>
          )}
          {pending?.kind === 'link' && (
            <>
              <DialogHeader><DialogTitle>Link a referred organization</DialogTitle><DialogDescription>Enter the code the applicant gave. An organization can only be referred once.</DialogDescription></DialogHeader>
              <form action={linkReferralAction} className="space-y-3">
                <div><span className={lab}>Referred organization</span><Select name="referredOrgId" aria-label="Referred organization" required defaultValue="" className={input}><option value="" disabled>Choose...</option>{orgs.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.code})</option>)}</Select></div>
                <label className="block"><span className={lab}>Referral code</span><input name="code" required maxLength={12} defaultValue={pending.code} autoCapitalize="characters" className={input} /></label>
                <button type="submit" className={cn(primary, 'h-11 w-full')}>Link</button>
              </form>
            </>
          )}
          {pending?.kind === 'end' && (
            <>
              <DialogHeader><DialogTitle>End this referral</DialogTitle><DialogDescription>{pending.row.referred_name} will stop earning commission for {pending.row.referrer_name}. This cannot be undone.</DialogDescription></DialogHeader>
              <form action={endReferralAction} className="space-y-3">
                <input type="hidden" name="id" value={pending.row.id} />
                <label className="block"><span className={lab}>Reason</span><input name="reason" required maxLength={300} className={input} /></label>
                <button type="submit" className={cn(primary, 'h-11 w-full')}>End referral</button>
              </form>
            </>
          )}
          {(pending?.kind === 'payout' || pending?.kind === 'adjust') && <MoneyForm key={pending.key} pending={pending} codes={codes} today={today} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MoneyForm({ pending, codes, today }: { pending: Money; codes: readonly ReferralCodeRow[]; today: string }) {
  const [org, setOrg] = useState(pending.org ?? '');
  const row = codes.find((c) => c.organization_id === org);
  const pay = pending.kind === 'payout';
  return (
    <>
      <DialogHeader>
        <DialogTitle>{pay ? 'Record a payout' : 'Adjust a balance'}</DialogTitle>
        <DialogDescription>{pay ? 'Send the money first, then record it. The organization is e-mailed.' : 'A negative amount removes commission. The reason is kept in the ledger.'}</DialogDescription>
      </DialogHeader>
      <form action={pay ? payoutAction : adjustCommissionAction} className="grid gap-3 sm:grid-cols-2">
        <input type="hidden" name="idempotencyKey" value={pending.key} />
        <div className="sm:col-span-2">
          <span className={lab}>Organization</span>
          <Select name="organizationId" aria-label="Organization" required value={org} onChange={(e) => setOrg(e.target.value)} className={input}><option value="" disabled>Choose...</option>{codes.map((c) => <option key={c.id} value={c.organization_id}>{c.organization_name}</option>)}</Select>
          {row && <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><Coins aria-hidden="true" className="h-3.5 w-3.5" />Available {usd(row.available_cents)}, on hold {usd(row.pending_cents)}</p>}
        </div>
        <label><span className={lab}>Amount (USD)</span><input name="amount" required inputMode="decimal" placeholder={pay ? '100.00' : '-25.00'} className={input} /></label>
        {pay ? (
          <>
            <div><span className={lab}>Method</span><Select name="method" aria-label="Method" defaultValue="wire" className={input}>{PAYOUT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}</Select></div>
            <div><span className={lab}>Sent on</span><DateField name="paidOn" label="Sent on" defaultValue={today} max={today} /></div>
            <label><span className={lab}>Reference</span><input name="reference" maxLength={120} className={input} /></label>
          </>
        ) : <label><span className={lab}>Reason</span><input name="reason" required maxLength={300} className={input} /></label>}
        <button type="submit" disabled={!org} className={cn(primary, 'h-11 sm:col-span-2')}>{pay ? 'Record payout' : 'Save adjustment'}</button>
      </form>
    </>
  );
}
