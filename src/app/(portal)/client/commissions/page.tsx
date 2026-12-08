import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { commissionsGet } from '@/lib/portal/aftersales/server';
import { formatRate, usd } from '@/lib/portal/aftersales/model';
import { messageFor } from '@/lib/portal/commerce/messages';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { dateOnly } from '@/components/portal/billing-ui';
import { NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Banknote, Clock3, Gift, ReceiptText, Send, Users, Wallet } from 'lucide-react';
import { CopyButton } from '@/components/portal/admin/copy-button';
import { Card, Empty, Header, Pill, Stat } from '@/components/portal/client/kit';

export const metadata: Metadata = { title: portalCopy.client.modules.commissions.title };

const ENTRY_LABEL = { accrual: 'Commission earned', adjustment: 'Adjustment', payout: 'Payout' } as const;

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/commissions');
  const t = portalCopy.client.modules.commissions;
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <NoOrganization />
      </>
    );
  }
  const c = await commissionsGet(org.id);
  return (
    <div className="space-y-5">
      <Header title={t.title} description={`${t.description} Organization: ${org.name}.`} />
      {!c.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(c.code)}</p>}
      {c.ok && !c.data.enrolled && (
        <Card title="Referral program" icon={Gift}>
          <Empty icon={Gift}>Your organization is not enrolled in the referral program. Contact your account manager if you would like to refer other businesses and earn a commission on their paid orders.</Empty>
        </Card>
      )}
      {c.ok && c.data.enrolled && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={Wallet} tint="bg-emerald-100 text-emerald-600" title="Available to pay out" value={usd(c.data.available_cents)} />
            <Stat icon={Clock3} tint="bg-amber-100 text-amber-600" title={`Pending (${c.data.hold_days}-day hold)`} value={usd(c.data.pending_cents)} delay={0.08} />
            <Stat icon={Banknote} tint="bg-violet-100 text-violet-600" title="Paid out so far" value={usd(c.data.paid_out_cents)} delay={0.12} />
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Card title="Your referral code" icon={Gift} action={<Pill tone={c.data.code_active ? 'good' : 'off'}>{c.data.code_active ? 'Active' : 'Paused'}</Pill>}>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 px-4 py-3">
                <p className="font-portal-heading text-2xl font-extrabold tracking-widest text-slate-900">{c.data.code}</p>
                <CopyButton text={c.data.code ?? ''} label="Copy referral code" />
              </div>
              <p className="mt-3 text-sm text-slate-500">
                Plan: {c.data.plan_name}, {formatRate(c.data.rate_bps)} of the wholesale value of each paid order from a business you refer. A commission becomes payable {c.data.hold_days} days after the customer&apos;s payment is confirmed.
                Give the code to the business when they apply; our team links it to their account.
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><Send aria-hidden="true" className="h-3.5 w-3.5" />Payouts are sent manually by our team (wire, Zelle, ACH or check) and recorded here.</p>
            </Card>
            <Card title={`Businesses you referred (${c.data.referrals.length})`} icon={Users} delay={0.1}>
              {c.data.referrals.length > 0 ? (
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto text-sm">
                  {c.data.referrals.map((r) => (
                    <li key={r.label} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="font-medium text-slate-800">{r.label} <span className="text-xs font-normal text-slate-500">since {r.started_on}</span></span>
                      <Pill tone={r.status === 'active' ? 'good' : 'off'}>{r.status === 'active' ? 'Active' : 'Ended'}</Pill>
                    </li>
                  ))}
                </ul>
              ) : <Empty icon={Users}>No referrals yet. Names and orders of referred businesses are never shown to you.</Empty>}
            </Card>
          </div>
          <Card title="Statement" icon={ReceiptText} delay={0.12}>
            {c.data.entries.length > 0 ? (
              <ul className="divide-y divide-slate-100 text-sm">
                {c.data.entries.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <span className="font-medium text-slate-900">
                      {ENTRY_LABEL[e.entry_type]}{e.referral ? ` from ${e.referral}` : ''}
                      <span className="block text-xs font-normal text-slate-500">
                        {dateOnly(e.created_at)}
                        {e.base_cents !== null && e.rate_bps !== null ? `, ${formatRate(e.rate_bps)} of ${usd(e.base_cents)}` : ''}
                        {e.available_at && new Date(e.available_at).getTime() > Date.now() ? `, payable from ${dateOnly(e.available_at)}` : ''}
                        {e.reason ? `, ${e.reason}` : ''}
                      </span>
                    </span>
                    <span className={`font-semibold tabular-nums ${e.amount_cents < 0 ? 'text-slate-500' : 'text-emerald-700'}`}>{e.amount_cents < 0 ? `-${usd(-e.amount_cents)}` : usd(e.amount_cents)}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty icon={ReceiptText}>Nothing on the statement yet.</Empty>}
          </Card>
        </>
      )}
    </div>
  );
}
