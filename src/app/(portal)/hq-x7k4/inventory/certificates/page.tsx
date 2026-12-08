import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminOrgsOverview } from '@/lib/portal/admin-ops/server';
import { adminCertificateTargets, adminCertificatesList } from '@/lib/portal/aftersales/server';
import { uuid } from '@/lib/portal/aftersales/schemas';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { CertificatesBoard } from '@/components/portal/admin/certificates-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: 'Certificates of analysis' };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/inventory/certificates', 'inventory.adjust');
  const ctx = await getStaffAccessContext();
  const canRead = evaluateCapability(ctx, 'documents.read').allowed;
  const orgParam = one(searchParams.org);
  const orgId = orgParam && uuid.safeParse(orgParam).success ? orgParam : null;
  const [orgs, list, targets] = await Promise.all([
    adminOrgsOverview(),
    canRead ? adminCertificatesList(orgId) : Promise.resolve(null),
    orgId ? adminCertificateTargets(orgId) : Promise.resolve(null),
  ]);
  const failed = [list, targets].find((r) => r && !r.ok);
  const tab = 'px-4 py-3 text-sm font-medium';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/inventory/certificates" />
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Certificates of analysis</h1>
        <p className="text-[15px] text-slate-500">Attach a certificate to a lot or an order. The customer can download it from their Certificates page.</p>
        <nav aria-label="Inventory sections" className="mt-3 flex flex-wrap gap-x-1 border-b border-slate-200">
          <Link href="/hq-x7k4/inventory" className={`${tab} text-slate-600 hover:text-slate-900`}>Overview</Link>
          <span aria-current="page" className={`${tab} border-b-2 border-cyan-500 text-cyan-700`}>Certificates</span>
          <Link href="/hq-x7k4/fulfillment/orders" className={`${tab} text-slate-600 hover:text-slate-900`}>Fulfillment orders</Link>
        </nav>
      </Reveal>
      {failed && !failed.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(failed.code)}</p>}
      <Reveal delay={0.06}>
        <CertificatesBoard
          orgs={orgs.ok ? orgs.data.organizations : []}
          orgId={orgId}
          targets={targets?.ok ? targets.data : null}
          certificates={list === null ? null : list.ok ? list.data.certificates : []}
        />
      </Reveal>
    </div>
  );
}
