import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { messageFor } from '@/lib/portal/commerce/server';
import { buildOrdersBoard } from '@/lib/portal/admin-ops/orders-board';
import { ORDERS_PAGE_SIZE, parseOrdersQuery, toFilter } from '@/lib/portal/admin-ops/orders-query';
import { parseRange } from '@/lib/portal/admin-ops/overview';
import { OrdersBoard } from '@/components/portal/admin/orders-board';
import type { Sp } from '@/components/portal/commerce-ui';

export const metadata: Metadata = { title: portalCopy.admin.modules.orders.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/orders', 'org.read');
  const range = parseRange(searchParams);
  const query = parseOrdersQuery(searchParams);
  const res = await buildOrdersBoard(range.from, range.to, toFilter(query, ORDERS_PAGE_SIZE));
  if (!res.ok) return <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>;
  const d = res.data;
  return (
    <OrdersBoard
      view={{ rows: d.orders, matched: d.matched, page: d.page, size: d.size, total: d.total, valueCents: d.valueCents, prevTotal: d.prevTotal, prevValueCents: d.prevValueCents, byStatus: d.byStatus, series: d.series, orgs: d.orgs, limited: d.limited }}
      query={query} range={{ from: range.from, to: range.to }} today={new Date().toISOString().slice(0, 10)}
    />
  );
}
