import type { Metadata } from 'next';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminFoList } from '@/lib/portal/inventory/server';
import { FO_STAFF_LABELS, isFoStatus } from '@/lib/portal/inventory/fulfillment';
import { messageFor } from '@/lib/portal/commerce/messages';
import { one, type Sp } from '@/components/portal/commerce-ui';
import { FoBoard } from '@/components/portal/admin/fo-board';
import { FulfillmentTabs } from '@/components/portal/admin/fulfillment-tabs';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: 'Fulfillment orders' };

/** Orders received through the API (and, later, other channels): the warehouse queue. `?status=` opens the table already filtered. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/fulfillment/orders', 'org.read');
  const raw = one(searchParams.status);
  const res = await adminFoList(null);
  const rows = res.ok ? res.data.orders : [];
  return (
    <div className="space-y-1">
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Fulfillment orders</h1>
        <p className="mb-4 text-[15px] text-slate-500">Orders to accept, allocate, pick, pack and ship.</p>
      </Reveal>
      <FulfillmentTabs active="orders" />
      {!res.ok && <p role="alert" className="mb-4 text-sm text-rose-600">{messageFor(res.code)}</p>}
      <FoBoard rows={rows} labels={FO_STAFF_LABELS} initial={isFoStatus(raw) ? (raw === 'pending' ? 'accept' : raw) : 'all'} capped={rows.length >= 200} />
    </div>
  );
}
