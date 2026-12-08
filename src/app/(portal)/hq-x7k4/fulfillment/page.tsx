import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminOnboardingList } from '@/lib/portal/onboarding/server';
import { STEP_COUNT } from '@/lib/portal/onboarding/steps';
import { messageFor } from '@/lib/portal/commerce/messages';
import { FulfillmentTabs } from '@/components/portal/admin/fulfillment-tabs';
import { Reveal } from '@/components/portal/admin/motion';
import { OnboardingBoard } from '@/components/portal/admin/onboarding-board';

export const metadata: Metadata = { title: portalCopy.admin.modules.fulfillment.title };

/** Onboarding list: every active organization with its progress and the steps waiting for review (steps waiting for review first). */
export default async function Page() {
  await requireStaffCapability('/hq-x7k4/fulfillment', 'onboarding.review');
  const res = await adminOnboardingList();
  const rows = res.ok ? [...res.data.organizations].sort((a, b) => b.submitted_steps.length - a.submitted_steps.length || a.organization_name.localeCompare(b.organization_name)) : [];
  return (
    <div className="space-y-1">
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Fulfillment</h1>
        <p className="mb-4 text-[15px] text-slate-500">Fulfillment onboarding and operations.</p>
      </Reveal>
      <FulfillmentTabs active="onboarding" />
      {!res.ok && <p role="alert" className="mb-4 text-sm text-rose-600">{messageFor(res.code)}</p>}
      <OnboardingBoard rows={rows} stepCount={STEP_COUNT} />
    </div>
  );
}
