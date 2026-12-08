import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, Check, ChevronRight, ExternalLink, Package, Tag, Truck, User } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireUser } from '@/lib/portal/auth';
import { catalogList, getMyOrganizations } from '@/lib/portal/commerce/server';
import { fulfillmentOrderGet, inboundList } from '@/lib/portal/inventory/server';
import { fulfillmentExtra } from '@/lib/portal/inventory/customer-fulfillment';
import { canCustomerCancel, customerLabel } from '@/lib/portal/inventory/fulfillment';
import { trackingUrl } from '@/lib/portal/inventory/tracking';
import { uuid } from '@/lib/portal/inventory/schemas';
import { lineProduct, productImage } from '@/lib/portal/product-image';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { Reveal } from '@/components/portal/admin/motion';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { PrintButton } from '@/components/portal/print-button';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { cancelFulfillmentOrderAction } from '../actions';

export const metadata: Metadata = { title: 'Fulfillment order' };

const CARD = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const H2 = 'font-portal-heading text-lg font-bold text-slate-900';
const QUIET = 'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5';
const STEPS = [['Order received', ['pending']], ['Preparing', ['queued', 'allocated', 'picked', 'packed', 'ready']], ['Shipped', ['shipped']], ['Delivered', ['delivered']]] as const;
const stamp = (iso: string) => `${iso.slice(0, 16).replace('T', ' ')} UTC`;

const Info = ({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) => (
  <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">{icon}</span><div className="min-w-0"><p className="text-xs text-slate-500">{label}</p>{children}</div></div>
);

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  await requireUser(`/client/fulfillment/orders/${params.id}`);
  if (!uuid.safeParse(params.id).success) notFound();
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) notFound();
  const [res, inbound, extra, catalog] = await Promise.all([fulfillmentOrderGet(org.id, params.id), inboundList(org.id), fulfillmentExtra(org.id, params.id), catalogList(org.id)]);
  if (!res.ok) notFound();
  const o = res.data.order;
  const canCancel = inbound.ok && inbound.data.can_edit && canCustomerCancel(o.status);
  const to = (k: string) => (typeof extra?.recipient[k] === 'string' ? (extra.recipient[k] as string) : '');
  const lines = extra ? extra.lines : o.lines.map((l) => ({ sku: l.sku, name: null, spec: null, quantity: l.quantity, lots: [] }));
  const url = trackingUrl(o.shipment?.carrier ?? null, o.shipment?.tracking_number ?? null);
  const reached = STEPS.reduce((n, [, statuses], i) => ((statuses as readonly string[]).includes(o.status) ? i : n), 0);
  const at = (i: number) => (i === 0 ? o.created_at : i === 2 ? o.shipment?.shipped_at : i === 3 ? o.shipment?.delivered_at ?? undefined : o.events.find((e) => (STEPS[1][1] as readonly string[]).includes(e.to_status))?.at);
  const pill = o.status === 'cancelled' ? 'bg-rose-100 text-rose-700' : o.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' : o.status === 'shipped' ? 'bg-sky-100 text-sky-700' : 'bg-amber-100 text-amber-700';

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/client" />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
          <Link href={`/client/stock?org=${org.id}`} className="hover:text-slate-900">Inventory</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          <Link href={`/client/fulfillment/orders?org=${org.id}`} className="hover:text-slate-900">Fulfillment Orders</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{o.order_number}</span>
        </nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3"><h1 className="font-portal-heading text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">{o.order_number}</h1><span className={`rounded-full px-3.5 py-1 text-sm font-semibold ${pill}`}>{customerLabel(o.status, o.sandbox)}</span></div>
            <p className="text-sm text-slate-500">Created on {o.created_at.slice(0, 10)} · Reference {o.external_ref}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PrintButton className={`${QUIET} hover:border-cyan-300`} />
            {canCancel && (
              <DialogButton label="Cancel order" title="Cancel this order?" description="You can cancel until we start allocating stock." className={`${QUIET} hover:border-rose-300 hover:text-rose-600`}>
                <form action={cancelFulfillmentOrderAction}>
                  <input type="hidden" name="organizationId" value={org.id} />
                  <input type="hidden" name="id" value={o.id} />
                  <button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Yes, cancel the order</button>
                </form>
              </DialogButton>
            )}
          </div>
        </div>
      </Reveal>

      {o.sandbox && <p className="rounded-2xl bg-slate-100 px-5 py-3.5 text-sm text-slate-600">This is a sandbox order from a test key: it is stored for testing and is never shipped.</p>}
      {o.open_exceptions.length > 0 && <p role="note" className="rounded-2xl bg-amber-50 px-5 py-3.5 text-sm text-amber-800">Our team is looking into a problem with this order and will contact you if we need anything.</p>}

      <Reveal delay={0.06} className={`${CARD} grid gap-5 sm:grid-cols-2 xl:grid-cols-4`}>
        <Info icon={<User aria-hidden="true" className="h-5 w-5" />} label="Destination">
          <p className="font-semibold text-slate-900">{to('name') || '—'}</p>
          <address className="text-sm not-italic text-slate-500">{[to('line1'), to('line2'), [to('city'), to('region'), to('postal')].filter(Boolean).join(', '), to('country')].filter(Boolean).map((l, i) => <span key={i} className="block">{l}</span>)}</address>
        </Info>
        <Info icon={<Calendar aria-hidden="true" className="h-5 w-5" />} label="Ship date"><p className="font-semibold text-slate-900">{o.shipment?.shipped_at.slice(0, 10) ?? 'Not shipped yet'}</p></Info>
        <Info icon={<Truck aria-hidden="true" className="h-5 w-5" />} label="Carrier"><p className="font-semibold text-slate-900">{o.shipment ? [o.shipment.carrier, o.shipment.service].filter(Boolean).join(' ') : '—'}</p></Info>
        <Info icon={<Tag aria-hidden="true" className="h-5 w-5" />} label="Tracking number">
          {url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all font-semibold text-indigo-600 hover:underline">{o.shipment?.tracking_number}<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a> : <p className="break-all font-semibold text-slate-900">{o.shipment?.tracking_number ?? '—'}</p>}
        </Info>
      </Reveal>

      <Reveal delay={0.1} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className={CARD}>
          <h2 className={H2}>Items <span className="font-normal text-slate-500">({lines.length})</span></h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <caption className="sr-only">Items</caption>
              <thead><tr className="bg-slate-50 text-slate-500"><th scope="col" className="rounded-l-lg px-3 py-2 font-semibold">Product</th><th scope="col" className="px-3 py-2 font-semibold">SKU</th><th scope="col" className="px-3 py-2 font-semibold">Lot</th><th scope="col" className="rounded-r-lg px-3 py-2 text-right font-semibold">Quantity</th></tr></thead>
              <tbody>
                {lines.map((l) => {
                  const product = l.name && catalog.ok ? lineProduct(l.name, catalog.data.items) : undefined;
                  return (
                    <tr key={l.sku} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-3"><span className="flex items-center gap-3"><ProductThumb name={l.name ?? l.sku} image={product ? productImage(product.slug) : undefined} className="h-14 w-14" /><span><span className="block font-semibold text-slate-900">{l.name ?? l.sku}</span><span className="text-xs text-slate-500">{l.spec}</span></span></span></td>
                      <td className="px-3 py-3 text-slate-600">{l.sku}</td>
                      <td className="px-3 py-3 text-slate-600">{l.lots.length === 0 ? '—' : l.lots.map((x) => <span key={x.lot_number} className="block">{x.lot_number}{x.expires_on && <span className="block text-xs text-slate-500">Exp {x.expires_on}</span>}</span>)}</td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">{l.quantity}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className={CARD}>
          <h2 className={H2}>Progress</h2>
          {o.status === 'cancelled' ? <p className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">This order was cancelled.</p> : (
            <ol className="mt-4">
              {STEPS.map(([label], i) => {
                const done = i <= reached;
                return (
                  <li key={label} className="relative flex gap-3 pb-6 last:pb-0">
                    {i < STEPS.length - 1 && <span aria-hidden="true" className={`absolute left-[13px] top-7 h-full w-0.5 ${i < reached ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
                    <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 bg-white'}`}>{done ? <Check aria-hidden="true" className="h-4 w-4" /> : <Package aria-hidden="true" className="h-3.5 w-3.5 text-slate-300" />}</span>
                    <span><span className={`block text-sm font-semibold ${done ? 'text-slate-900' : 'text-slate-500'}`}>{label}</span>{done && at(i) && <span className="text-xs text-slate-500">{stamp(at(i)!)}</span>}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </Reveal>
    </div>
  );
}
