import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ChevronRight } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { listQuery } from '@/lib/portal/commerce/list-query';
import { fulfillmentPage } from '@/lib/portal/inventory/customer-fulfillment';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Reveal } from '@/components/portal/admin/motion';
import { FulfillmentBoard } from '@/components/portal/client/fulfillment-board';

export const metadata: Metadata = { title: 'Fulfillment orders' };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/fulfillment/orders');
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title="Fulfillment orders" />
        <NoOrganization />
      </>
    );
  }
  const query = listQuery((k) => one(searchParams[k]), ['all', 'processing', 'shipped', 'delivered', 'cancelled']);
  const data = await fulfillmentPage(org.id, query);
  return (
    <div className="space-y-5">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href={`/client/stock?org=${org.id}`} className="hover:text-slate-900">Inventory</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">Fulfillment Orders</span></nav>
          <h1 className="mt-2 font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Fulfillment Orders</h1>
          <p className="text-[15px] text-slate-500">Orders that ship your inventory to your customers. Organization: {org.name}.</p>
        </div>
        <Link href="/client/api-docs" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"><BookOpen aria-hidden="true" className="h-4 w-4 text-cyan-600" />How to send orders (API)</Link>
      </Reveal>
      {data ? <FulfillmentBoard key={org.id} data={data} query={query} organizationId={org.id} today={new Date().toISOString().slice(0, 10)} />
        : <p role="alert" className="text-sm text-rose-600">Your fulfillment orders could not be loaded. Please try again shortly.</p>}
    </div>
  );
}
