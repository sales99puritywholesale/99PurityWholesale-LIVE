import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminFeeList, adminSettingsGet } from '@/lib/portal/admin-ops/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { mailConfigured, senderFor, teamRecipients } from '@/lib/mail/send';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { SettingsBoard } from '@/components/portal/admin/settings-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.settings.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  const user = await requireStaffCapability('/hq-x7k4/settings', 'flags.read');
  const t = portalCopy.admin.modules.settings;
  const ctx = await getStaffAccessContext();
  const canSeeFees = evaluateCapability(ctx, 'org.billing.read').allowed;
  const [settings, fees] = await Promise.all([adminSettingsGet(), canSeeFees ? adminFeeList() : Promise.resolve(null)]);
  // addresses only: the sending key itself is never read into the page
  const email = {
    configured: mailConfigured(),
    senders: ([['accounts', 'Accounts and security'], ['orders', 'Orders'], ['billing', 'Billing'], ['fulfillment', 'Fulfillment and stock']] as const).map(([s, use]) => ({ address: senderFor(s), use })),
    team: teamRecipients(),
    you: user.email ?? '',
  };
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/settings" />
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
        <p className="text-[15px] text-slate-500">{t.description}</p>
      </Reveal>
      {!settings.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(settings.code)}</p>}
      {fees && !fees.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(fees.code)}</p>}
      <Reveal delay={0.05}>
        <SettingsBoard
          settings={settings.ok ? settings.data.settings : null}
          fees={fees?.ok ? fees.data.fees : null}
          flags={settings.ok ? settings.data.flags : {}}
          gates={settings.ok ? settings.data.gates : {}}
          email={email}
          canWrite={evaluateCapability(ctx, 'flags.write').allowed}
          canFees={evaluateCapability(ctx, 'financial.write').allowed}
          today={new Date().toISOString().slice(0, 10)}
        />
      </Reveal>
    </div>
  );
}
