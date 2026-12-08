import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminOrgsOverview } from '@/lib/portal/admin-ops/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { OrganizationsBoard } from '@/components/portal/admin/organizations-board';

export const metadata: Metadata = { title: portalCopy.admin.modules.organizations.title };

/** Organizations: the list is read once and filtered, searched, sorted and paged in the browser. Creating one is a server action; the database re-checks the permission. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/organizations', 'org.read');
  const res = await adminOrgsOverview();
  const canCreate = evaluateCapability(await getStaffAccessContext(), 'org.manage').allowed;
  return (
    <>
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/organizations" />
      {!res.ok && <p role="alert" className="mb-4 text-sm text-red-700">{messageFor(res.code)}</p>}
      <OrganizationsBoard rows={res.ok ? res.data.organizations : []} canSeeFinance={res.ok && res.data.can_see_finance} canCreate={canCreate} />
    </>
  );
}
