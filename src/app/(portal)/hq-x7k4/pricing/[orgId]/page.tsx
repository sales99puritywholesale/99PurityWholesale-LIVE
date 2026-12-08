import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminCatalogList, adminOrgCatalogGet, adminOrgsList, messageFor } from '@/lib/portal/commerce/server';
import { uuid } from '@/lib/portal/commerce/schemas';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { OrgPricingBoard } from '@/components/portal/admin/org-pricing-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: 'Organization catalog and pricing' };

export default async function Page({ params, searchParams }: { params: { orgId: string }; searchParams: Sp }) {
  await requireStaffCapability(`/hq-x7k4/pricing/${params.orgId}`, 'org.manage');
  if (!uuid.safeParse(params.orgId).success) notFound();
  const [catalog, orgs, base] = await Promise.all([adminOrgCatalogGet(params.orgId), adminOrgsList(), adminCatalogList()]);
  if (!catalog.ok) {
    if (catalog.code === 'organization_not_found') notFound();
    return <p role="alert" className="text-sm text-rose-600">{messageFor(catalog.code)}</p>;
  }
  const org = orgs.ok ? orgs.data.organizations.find((o) => o.id === params.orgId) : undefined;
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{org?.name ?? 'Organization'}</h1>
            <p className="text-[15px] text-slate-500">{org ? `${org.code} · ` : ''}Customers see only published products, at their own price.</p>
          </div>
          <Link href="/hq-x7k4/pricing" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300"><ArrowLeft aria-hidden="true" className="h-4 w-4" />All organizations</Link>
        </div>
      </Reveal>
      {!base.ok && <p role="alert" className="text-sm text-rose-600">Prices could not be loaded: {messageFor(base.code)}</p>}
      <Reveal delay={0.05}>
        <OrgPricingBoard orgId={params.orgId} products={catalog.data.products} rules={catalog.data.rules} catalog={base.ok ? base.data.products : []} members={org?.members ?? null} />
      </Reveal>
    </div>
  );
}
