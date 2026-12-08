import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, ChevronLeft, ChevronRight, Circle, FileText, Pencil, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminGatesList } from '@/lib/portal/onboarding/server';
import { GATE_TITLES, type GateCode } from '@/lib/portal/onboarding/steps';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { FulfillmentTabs } from '@/components/portal/admin/fulfillment-tabs';
import { GrowBar } from '@/components/portal/admin/grow-bar';
import { Reveal } from '@/components/portal/admin/motion';
import { recordGateAction } from '../../onboarding-actions';

export const metadata: Metadata = { title: 'Compliance gates' };

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const PRIMARY = 'rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const QUIET = 'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:text-rose-600';

/** The six compliance gates (SECURITY-ASSESSMENT). A gate is a recorded fact (with a note naming the evidence); go-live and label approval depend on them. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/fulfillment/gates', 'gates.read');
  const res = await adminGatesList();
  const canWrite = evaluateCapability(await getStaffAccessContext(), 'gates.write').allowed;
  const gates = res.ok ? res.data.gates : [];
  const recorded = gates.filter((g) => g.status === 'recorded').length;
  const pct = gates.length ? Math.round((recorded / gates.length) * 100) : 0;

  const noteForm = (code: string, status: 'recorded' | 'revoked') => (
    <form action={recordGateAction} className="space-y-3">
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="status" value={status} />
      <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-600">Evidence or note (required)</span>
        <textarea name="note" required maxLength={500} rows={3} placeholder={status === 'recorded' ? 'Name the approval or document that satisfies this gate...' : 'Why is this gate being revoked?'} className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
      </label>
      <button type="submit" className={status === 'recorded' ? `w-full ${PRIMARY}` : 'w-full rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-rose-700'}>{status === 'recorded' ? 'Record gate' : 'Revoke gate'}</button>
    </form>
  );

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/fulfillment/gates" />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/fulfillment" className="hover:text-slate-900">Fulfillment</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">Compliance gates</span></nav>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Compliance gates</h1>
            <p className="text-[15px] text-slate-500">Recorded approvals that must exist before labels are approved and organizations go live.</p>
          </div>
          <Link href="/hq-x7k4/fulfillment" className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow"><ChevronLeft aria-hidden="true" className="h-4 w-4" />Back to onboarding</Link>
        </div>
      </Reveal>
      <FulfillmentTabs active="gates" />
      {!res.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>}

      {res.ok && (
        <Reveal delay={0.05}>
          <section className="flex flex-wrap items-center gap-6 rounded-2xl border border-white bg-gradient-to-r from-cyan-50 to-sky-50 p-5 shadow-[0_8px_24px_rgba(16,24,40,0.05)]">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-cyan-600 shadow-sm"><ShieldCheck aria-hidden="true" className="h-7 w-7" /></span>
            <div className="mr-4"><p className="text-sm text-slate-600">Compliance status</p><p className="font-portal-heading text-xl font-extrabold text-slate-900">{recorded} of {gates.length} gates recorded</p></div>
            <div className="flex min-w-[14rem] flex-1 items-center gap-4"><GrowBar percent={pct} label={`${recorded} of ${gates.length} gates recorded`} /><span className="whitespace-nowrap text-sm font-semibold text-slate-700">{pct}% complete</span></div>
          </section>
        </Reveal>
      )}

      <Reveal delay={0.1}>
        <section className={panel}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <caption className="sr-only">Compliance gates</caption>
              <thead>
                <tr className="border-b border-slate-100 text-sm text-slate-500">
                  <th scope="col" className="px-6 py-3 font-semibold">Gate</th><th scope="col" className="px-3 py-3 font-semibold">Requirement</th><th scope="col" className="px-3 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Evidence / Note</th><th scope="col" className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {gates.map((g) => {
                  const title = GATE_TITLES[g.code as GateCode] ?? g.code;
                  const st = g.status === 'recorded' ? { label: 'Recorded', cls: 'bg-emerald-100 text-emerald-700', Icon: CheckCircle2 } : g.status === 'revoked' ? { label: 'Revoked', cls: 'bg-rose-100 text-rose-700', Icon: XCircle } : { label: 'Not recorded', cls: 'bg-rose-50 text-rose-600', Icon: Circle };
                  // A new status or date remounts the buttons, so an open dialog closes after the action.
                  const key = `${g.status}-${g.recorded_at ?? ''}-${g.note ?? ''}`;
                  return (
                    <tr key={g.code} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40">
                      <td className="px-6 py-4"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-sm font-bold text-cyan-700">{g.code}</span></td>
                      <td className="px-3 py-4 text-sm font-semibold text-slate-900">{title}</td>
                      <td className="px-3 py-4"><span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}><st.Icon aria-hidden="true" className="h-3.5 w-3.5" />{st.label}</span></td>
                      <td className="max-w-[18rem] px-3 py-4 text-sm text-slate-700">{g.note ? <span className="flex items-start gap-2"><FileText aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" /><span className="break-words">{g.note}{g.recorded_at ? ` (${g.recorded_at.slice(0, 10)})` : ''}</span></span> : <span className="text-slate-300">—</span>}</td>
                      <td className="px-6 py-4">
                        {canWrite ? (
                          <div className="flex items-center justify-end gap-2">
                            <DialogButton key={`r-${key}`} label="Record" icon={<Pencil aria-hidden="true" className="h-3.5 w-3.5" />} title={`Record ${g.code}`} description={title} className={PRIMARY}>{noteForm(g.code, 'recorded')}</DialogButton>
                            {g.status === 'recorded'
                              ? <DialogButton key={`v-${key}`} label="Revoke" icon={<Trash2 aria-hidden="true" className="h-3.5 w-3.5" />} title={`Revoke ${g.code}`} description={title} className={QUIET}>{noteForm(g.code, 'revoked')}</DialogButton>
                              : <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-slate-100 px-4 py-2 text-sm font-semibold text-slate-300" title="Only a recorded gate can be revoked"><Trash2 aria-hidden="true" className="h-3.5 w-3.5" />Revoke</span>}
                          </div>
                        ) : <p className="text-right text-xs text-slate-400">Read only for your role</p>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
