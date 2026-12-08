'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Bell, CheckCircle2, CreditCard, Lock, Mail, Plug, Plus, Receipt, Send, ShieldCheck, Users, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';
import { retireFeeAction, saveFeeAction, saveSettingAction, sendTestEmailAction } from '@/app/(portal)/hq-x7k4/ops-actions';
import { FEE_UNITS, FEE_UNIT_LABELS, SETTING_KEYS, SETTING_LABELS, feeIsCurrent, formatFee, type SettingKey } from '@/lib/portal/admin-ops/model';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select } from '../ui/select';
import { DateField } from './date-range';

const panel = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const primary = 'inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-40 disabled:shadow-none';
const quiet = 'inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-all hover:border-cyan-300 hover:text-cyan-700';

export type FeeRow = { id: string; code: string; name: string; amount_cents: number; unit: (typeof FEE_UNITS)[number]; effective_from: string; effective_to: string | null; note: string | null };
type Email = { configured: boolean; senders: readonly { address: string; use: string }[]; team: readonly string[]; you: string };
type Props = {
  settings: Readonly<Record<string, string>> | null; fees: readonly FeeRow[] | null; flags: Readonly<Record<string, boolean>>; gates: Readonly<Record<string, string>>;
  email: Email; canWrite: boolean; canFees: boolean; today: string;
};
type Section = 'payments' | 'fees' | 'email' | 'compliance';

const SECTIONS: readonly (readonly [Section, string, string, typeof Mail])[] = [
  ['payments', 'Payments', 'How to pay and invoice footer', CreditCard],
  ['fees', 'Fees', 'Your fee schedule', Receipt],
  ['email', 'E-mail', 'Sending addresses and test', Mail],
  ['compliance', 'Compliance', 'Feature flags and gates', ShieldCheck],
];
const SHORTCUTS: readonly (readonly [string, string, typeof Mail])[] = [
  ['/hq-x7k4/staff', 'Team and access', Users], ['/hq-x7k4/integrations', 'Integrations', Plug], ['/hq-x7k4/notifications', 'Notifications', Bell], ['/hq-x7k4/audit', 'Audit log', Lock],
];

function Heading({ icon, title, text, children }: { icon: ReactNode; title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{icon}</span>
      <div className="mr-auto"><h2 className="font-portal-heading text-lg font-bold text-slate-900">{title}</h2><p className="text-sm text-slate-500">{text}</p></div>
      {children}
    </div>
  );
}

export function SettingsBoard({ settings, fees, flags, gates, email, canWrite, canFees, today }: Props) {
  const reduce = useReducedMotion();
  const [section, setSection] = useState<Section>('payments');
  const shown = SECTIONS.filter(([id]) => id !== 'fees' || fees !== null);
  return (
    <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label="Settings sections" className={cn(panel, 'self-start p-3')}>
        {shown.map(([id, title, text, Icon]) => (
          <button key={id} type="button" aria-current={section === id} onClick={() => setSection(id)} className={cn('relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors', section === id ? 'bg-cyan-50' : 'hover:bg-slate-50')}>
            {section === id && <motion.span layoutId={reduce ? undefined : 'set-nav'} className="absolute inset-y-2 left-0 w-1 rounded-full bg-cyan-500" />}
            <Icon aria-hidden="true" className={cn('h-5 w-5 shrink-0', section === id ? 'text-cyan-600' : 'text-slate-400')} />
            <span><span className={cn('block text-sm font-semibold', section === id ? 'text-cyan-800' : 'text-slate-900')}>{title}</span><span className="block text-xs text-slate-500">{text}</span></span>
          </button>
        ))}
        <p className="mt-3 border-t border-slate-100 px-3 pb-1 pt-3 text-xs font-semibold text-slate-400">Shortcuts</p>
        {SHORTCUTS.map(([href, text, Icon]) => <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-cyan-700"><Icon aria-hidden="true" className="h-4 w-4 text-slate-400" /><span className="flex-1">{text}</span><ArrowUpRight aria-hidden="true" className="h-4 w-4 text-slate-300" /></Link>)}
      </nav>

      <div className="min-w-0">
        {/* kept mounted so unsaved text survives switching sections */}
        <div className={section === 'payments' ? '' : 'hidden'}>{settings ? <Payments settings={settings} canWrite={canWrite} /> : <section className={panel}><p className="text-sm text-slate-500">Settings could not be loaded.</p></section>}</div>
        {section === 'fees' && fees !== null && <Fees fees={fees} canFees={canFees} today={today} />}
        {section === 'email' && <EmailSection email={email} canWrite={canWrite} />}
        {section === 'compliance' && (
          <section className={panel}>
            <Heading icon={<ShieldCheck aria-hidden="true" className="h-6 w-6" />} title="Compliance" text="Feature flags are locked until their gate is recorded."><Link href="/hq-x7k4/fulfillment/gates" className={quiet}>Open gates<ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link></Heading>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {([['Feature flags', Object.entries(flags).map(([k, v]) => [k, v ? 'On' : 'Off (locked)', v] as const)], ['Gates', Object.entries(gates).map(([k, v]) => [k, v === 'recorded' ? 'Recorded' : 'Not recorded', v === 'recorded'] as const)]] as const).map(([title, rows]) => (
                <div key={title} className="rounded-2xl border border-slate-100 p-4">
                  <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                  <ul className="mt-2 divide-y divide-slate-100">
                    {rows.map(([k, text, on]) => <li key={k} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="capitalize text-slate-700">{k.replace(/_/g, ' ')}</span><span className={cn('rounded-full px-3 py-1 text-xs font-semibold', on ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{text}</span></li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Payments({ settings, canWrite }: { settings: Readonly<Record<string, string>>; canWrite: boolean }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const value = (k: SettingKey) => draft[k] ?? settings[k] ?? '';
  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className={panel}>
        <Heading icon={<CreditCard aria-hidden="true" className="h-6 w-6" />} title="Payments" text="What customers see on every invoice." />
        {SETTING_KEYS.map((k) => (
          <form key={k} action={saveSettingAction} className="mt-5">
            <input type="hidden" name="key" value={k} />
            <label className="block"><span className="text-sm font-semibold text-slate-900">{SETTING_LABELS[k].title}</span><span className="mb-2 block text-xs text-slate-500">{SETTING_LABELS[k].hint}</span>
              <textarea name="value" rows={k === 'payment_instructions' ? 6 : 3} maxLength={2000} readOnly={!canWrite} value={value(k)} onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))} className={input} />
            </label>
            {canWrite && (
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-xs tabular-nums text-slate-400">{value(k).length} / 2000</span>
                <button type="submit" disabled={value(k) === (settings[k] ?? '')} className={primary}>Save</button>
              </div>
            )}
          </form>
        ))}
      </section>
      <aside className={cn(panel, 'self-start')}>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Invoice preview</p>
        <div className="mt-3 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-800">
          <p className="font-semibold">How to pay</p>
          <p className="whitespace-pre-wrap break-words">{value('payment_instructions').trim() || <span className="text-amber-700">Not set. Customers are not told how to pay.</span>}</p>
          {value('invoice_footer').trim() && <p className="mt-4 whitespace-pre-wrap break-words border-t border-slate-100 pt-3 text-xs text-slate-500">{value('invoice_footer')}</p>}
        </div>
      </aside>
    </div>
  );
}

function Fees({ fees, canFees, today }: { fees: readonly FeeRow[]; canFees: boolean; today: string }) {
  const [dialog, setDialog] = useState<null | { kind: 'save'; fee: FeeRow | null } | { kind: 'end'; fee: FeeRow }>(null);
  useEffect(() => setDialog(null), [fees]);
  const state = (f: FeeRow) => (feeIsCurrent(f.effective_from, f.effective_to, today) ? ['Current', 'bg-emerald-100 text-emerald-700'] : f.effective_to ? ['Ended', 'bg-slate-100 text-slate-600'] : ['Scheduled', 'bg-sky-100 text-sky-700']);
  const current = fees.filter((f) => feeIsCurrent(f.effective_from, f.effective_to, today)).length;
  return (
    <section className={panel}>
      <Heading icon={<Receipt aria-hidden="true" className="h-6 w-6" />} title="Fee schedule" text={`${current} current fee${current === 1 ? '' : 's'}. Customers see current fees on their billing page.`}>
        {canFees && <button type="button" onClick={() => setDialog({ kind: 'save', fee: null })} className={primary}><Plus aria-hidden="true" className="h-4 w-4" />Add fee</button>}
      </Heading>
      {fees.length === 0 ? <p className="py-12 text-center text-sm text-slate-500">No fees yet.</p> : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Fees</caption>
            <thead><tr className="border-b border-slate-100 text-slate-500"><th scope="col" className="py-3 pr-3 font-semibold">Fee</th><th scope="col" className="px-3 py-3 font-semibold">Price</th><th scope="col" className="px-3 py-3 font-semibold">Period</th><th scope="col" className="px-3 py-3 font-semibold">Status</th><th scope="col" className="py-3 pl-3"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-3.5 pr-3"><p className="font-semibold text-slate-900">{f.name}</p><p className="text-xs text-slate-500">{f.code}{f.note ? ` · ${f.note}` : ''}</p></td>
                  <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-slate-900">{formatFee(f.amount_cents, f.unit)}</td>
                  <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-slate-700">{f.effective_from} → {f.effective_to ?? 'open'}</td>
                  <td className="px-3 py-3.5"><span className={cn('rounded-full px-3 py-1 text-xs font-semibold', state(f)[1])}>{state(f)[0]}</span></td>
                  <td className="py-3.5 pl-3">
                    {canFees && f.effective_to === null && (
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setDialog({ kind: 'save', fee: f })} className={quiet}>Change price</button>
                        <button type="button" onClick={() => setDialog({ kind: 'end', fee: f })} className={cn(quiet, 'hover:border-rose-300 hover:text-rose-600')}>End</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Dialog open={dialog !== null} onOpenChange={(o) => { if (!o) setDialog(null); }}>
        {dialog && (
          <DialogContent className="max-w-lg">
            {dialog.kind === 'end' ? (
              <>
                <DialogHeader><DialogTitle>End {dialog.fee.name}?</DialogTitle><DialogDescription>The fee applies up to and including the end date, and stays in the history.</DialogDescription></DialogHeader>
                <form action={retireFeeAction} className="space-y-3">
                  <input type="hidden" name="code" value={dialog.fee.code} />
                  <div><span className={lab}>Last day</span><DateField name="effectiveTo" label="Last day" defaultValue={today} /></div>
                  <button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">End fee</button>
                </form>
              </>
            ) : (
              <>
                <DialogHeader><DialogTitle>{dialog.fee ? `Change ${dialog.fee.name}` : 'Add fee'}</DialogTitle><DialogDescription>{dialog.fee ? 'The old price ends the day before the new start date and stays in the history.' : 'A code that already exists replaces that fee from the start date.'}</DialogDescription></DialogHeader>
                <form action={saveFeeAction} className="grid grid-cols-2 gap-3">
                  {dialog.fee ? <input type="hidden" name="code" value={dialog.fee.code} /> : <label className="col-span-2"><span className={lab}>Code (letters, digits, underscore)</span><input name="code" required maxLength={40} placeholder="per_order_fee" className={input} /></label>}
                  <label className="col-span-2"><span className={lab}>Name</span><input name="name" required maxLength={120} defaultValue={dialog.fee?.name} className={input} /></label>
                  <label><span className={lab}>Amount (USD)</span><input name="amount" required inputMode="decimal" placeholder="5.00" defaultValue={dialog.fee ? (dialog.fee.amount_cents / 100).toFixed(2) : ''} className={input} /></label>
                  <label><span className={lab}>Per</span><Select name="unit" defaultValue={dialog.fee?.unit ?? 'per_order'} className={cn(input, 'h-[42px]')}>{FEE_UNITS.map((u) => <option key={u} value={u}>{FEE_UNIT_LABELS[u]}</option>)}</Select></label>
                  <div className="col-span-2"><span className={lab}>Starts on</span><DateField name="effectiveFrom" label="Starts on" defaultValue={today} /></div>
                  <label className="col-span-2"><span className={lab}>Note (optional)</span><input name="note" maxLength={300} className={input} /></label>
                  <button type="submit" className={cn(primary, 'col-span-2')}>Save fee</button>
                </form>
              </>
            )}
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

function EmailSection({ email, canWrite }: { email: Email; canWrite: boolean }) {
  return (
    <section className={panel}>
      <Heading icon={<Mail aria-hidden="true" className="h-6 w-6" />} title="E-mail" text="How this site sends mail. Change these in your hosting environment, not here.">
        <span className={cn('inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold', email.configured ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700')}>
          {email.configured ? <CheckCircle2 aria-hidden="true" className="h-4 w-4" /> : <XCircle aria-hidden="true" className="h-4 w-4" />}{email.configured ? 'Sending is set up' : 'Sending is not set up'}
        </span>
      </Heading>
      <ul className="mt-4 divide-y divide-slate-100 text-sm">
        {email.senders.map((s) => <li key={s.use} className="flex flex-wrap justify-between gap-2 py-2.5"><span className="text-slate-500">{s.use}</span><span className="font-semibold text-slate-900">{s.address}</span></li>)}
        <li className="flex flex-wrap justify-between gap-2 py-2.5"><span className="text-slate-500">Team notifications go to</span><span className="font-semibold text-slate-900">{email.team.join(', ')}</span></li>
      </ul>
      {canWrite && (
        <form action={sendTestEmailAction} className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl bg-cyan-50/60 p-4">
          <label className="block w-56"><span className={lab}>Send from</span><Select name="stream" defaultValue="accounts" className={cn(input, 'h-[42px]')}>{['accounts', 'orders', 'billing', 'fulfillment'].map((s) => <option key={s} value={s}>{s}@</option>)}</Select></label>
          <button type="submit" className={primary}><Send aria-hidden="true" className="h-4 w-4" />Send me a test e-mail</button>
          <p className="w-full text-xs text-slate-500">It goes to your own sign-in address, {email.you}.</p>
        </form>
      )}
    </section>
  );
}
