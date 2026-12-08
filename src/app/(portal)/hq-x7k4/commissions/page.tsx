import type { Metadata } from 'next';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminOrgsOverview } from '@/lib/portal/admin-ops/server';
import { adminCommissionOverview } from '@/lib/portal/aftersales/server';
import { adminCommissionLedger } from '@/lib/portal/aftersales/ledger';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { CommissionsBoard } from '@/components/portal/admin/commissions-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: 'Commissions' };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/commissions', 'org.billing.read');
  const ctx = await getStaffAccessContext();
  const [data, orgs, ledger] = await Promise.all([adminCommissionOverview(), adminOrgsOverview(), adminCommissionLedger()]);
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/commissions" />
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Commissions</h1>
        <p className="text-[15px] text-slate-500">Referral plans, referral codes, accrual from paid invoices, and manual payouts.</p>
      </Reveal>
      {!data.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(data.code)}</p>}
      {data.ok && (
        <Reveal delay={0.05}>
          <CommissionsBoard
            {...data.data}
            orgs={orgs.ok ? orgs.data.organizations.map((o) => ({ id: o.id, name: o.name, code: o.code })) : []}
            ledger={ledger.ok ? ledger.data : null}
            canWrite={evaluateCapability(ctx, 'financial.write').allowed}
            today={new Date().toISOString().slice(0, 10)}
          />
        </Reveal>
      )}
    </div>
  );
}
