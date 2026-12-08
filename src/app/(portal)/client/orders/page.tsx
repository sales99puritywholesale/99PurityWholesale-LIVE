import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations, messageFor, ordersList } from '@/lib/portal/commerce/server';
import { customerOrdersPage, type OrdersPage } from '@/lib/portal/commerce/customer-orders';
import { productImage as image } from '@/lib/portal/product-image';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Reveal } from '@/components/portal/admin/motion';
import { CustomerOrdersBoard } from '@/components/portal/client/orders-board';
import { ORDER_TABS, listQuery } from '@/lib/portal/commerce/list-query';
import { exportOrdersAction } from '../export-actions';
import { reorderAction } from '../dashboard-actions';

export const metadata: Metadata = { title: portalCopy.client.modules.orders.title };


export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/orders');
  const t = portalCopy.client.modules.orders;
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
  const query = listQuery((k) => one(searchParams[k]), ORDER_TABS);
  // if the full page cannot be read, the plain list of recent orders is shown (without lines, filters or paging)
  const full = await customerOrdersPage(org.id, query);
  const plain = full ? null : await ordersList(org.id);
  const recent = plain?.ok ? plain.data.orders.map((o) => ({ ...o, ship_to: {}, items: [], events: [], invoice: null })) : [];
  const data: OrdersPage = full ?? {
    orders: recent, matching: recent.length,
    counts: { all: recent.length, placed: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 },
    totals: { count: recent.length, value_cents: 0, shipped: 0, delivered: 0, recent_count: 0, before_count: 0, recent_cents: 0, before_cents: 0 },
  };
  const orders = data.orders;
  const images = Object.fromEntries(orders.flatMap((o) => o.items).flatMap((i) => (image(i.slug) ? [[i.slug, image(i.slug)!]] : [])));
  return (
    <div className="space-y-5">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
          <p className="text-[15px] text-slate-500">View and track your wholesale orders. Organization: {org.name}.</p>
        </div>
        <Link href={`/client/shop?org=${org.id}`} className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <Plus aria-hidden="true" className="h-4 w-4" />Place New Order
        </Link>
      </Reveal>
      {plain && !plain.ok && <p role="alert" className="text-sm text-portal-danger">{messageFor(plain.code)}</p>}
      <CustomerOrdersBoard key={org.id} data={data} query={full ? query : { tab: 'all', q: '', from: '', to: '', page: 1 }} exportRows={exportOrdersAction} detailed={!!full} organizationId={org.id} images={images} today={new Date().toISOString().slice(0, 10)} reorder={reorderAction} />
    </div>
  );
}
