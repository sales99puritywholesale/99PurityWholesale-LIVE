import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminApplicationsList } from '@/lib/portal/admin-ops/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { ApplicationsBoard } from '@/components/portal/admin/applications-board';

export const metadata: Metadata = { title: portalCopy.admin.modules.applications.title };

/** Applications: the whole list is read once (every status) and filtered, searched, sorted and paged in the browser. Approving, rejecting and adding still run as server actions and the database re-checks every one. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/applications', 'applications.read.basic');
  const res = await adminApplicationsList(null);
  const canReview = evaluateCapability(await getStaffAccessContext(), 'applications.review').allowed;
  return (
    <>
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/applications" />
      {!res.ok && <p role="alert" className="mb-4 text-sm text-red-700">{messageFor(res.code)}</p>}
      <ApplicationsBoard rows={res.ok ? res.data.applications : []} canSeeContact={res.ok && res.data.can_see_contact} canReview={canReview} />
    </>
  );
}
