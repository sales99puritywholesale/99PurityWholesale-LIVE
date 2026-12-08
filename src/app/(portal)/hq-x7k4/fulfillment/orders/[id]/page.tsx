import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, Check, ChevronRight, MapPin, Truck } from 'lucide-react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminFoGet } from '@/lib/portal/inventory/server';
import { FO_STAFF_LABELS, FO_STATUSES, NEXT_STEP, canStaffCancel } from '@/lib/portal/inventory/fulfillment';
import { uuid } from '@/lib/portal/inventory/schemas';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { CopyButton } from '@/components/portal/admin/copy-button';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { Reveal } from '@/components/portal/admin/motion';
import { PackingSlip } from '@/components/portal/admin/packing-slip';
import { PrintButton } from '@/components/portal/print-button';
import { resolveExceptionAction, transitionAction } from '../../../inventory-actions';
import { SuggestField } from '@/components/portal/ui/fields';

export const metadata: Metadata = { title: 'Fulfillment order' };

const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const primary = 'w-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const STEPS = FO_STATUSES.filter((s) => s !== 'cancelled');
const label = (s: string) => FO_STAFF_LABELS[s as keyof typeof FO_STAFF_LABELS] ?? s;

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  const path = `/hq-x7k4/fulfillment/orders/${params.id}`;
  await requireStaffCapability(path, 'org.read');
  if (!uuid.safeParse(params.id).success) notFound();
  const res = await adminFoGet(params.id);
  if (!res.ok) notFound();
  const { order, recipient, reservations, organization_name, organization_code } = res.data;
  const canProcess = evaluateCapability(await getStaffAccessContext(), 'fulfillment.process').allowed && !order.sandbox;
  const next = NEXT_STEP[order.status];
  const hidden = <input type="hidden" name="orderId" value={order.id} />;
  const reached = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  const address = Object.values(recipient).filter(Boolean);
  const units = order.lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <div className="space-y-5">
      <PackingSlip number={order.order_number} reference={order.external_ref} company={organization_name} address={address} lines={order.lines} picks={reservations.filter((r) => r.status !== 'released')} />
      <Flash sp={searchParams} stepUpNext={path} />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/fulfillment/orders" className="hover:text-slate-900">Fulfillment orders</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{order.order_number}</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-portal-heading text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">{order.order_number}</h1>
              <span className={`rounded-full px-3.5 py-1 text-sm font-semibold ${order.status === 'cancelled' ? 'bg-rose-100 text-rose-700' : order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>{label(order.status)}</span>
              {order.sandbox && <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">Sandbox</span>}
            </div>
            <p className="text-sm text-slate-500">{organization_name} ({organization_code}) · Reference {order.external_ref}</p>
          </div>
          <span className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm"><PrintButton label="Print packing slip" /></span>
        </div>
      </Reveal>

      {order.status !== 'cancelled' && (
        <Reveal delay={0.05}>
          <ol aria-label="Progress" className={`${card} flex overflow-x-auto`}>
            {STEPS.map((s, i) => (
              <li key={s} aria-current={i === reached ? 'step' : undefined} className="relative flex min-w-[88px] flex-1 flex-col items-center gap-2 text-center">
                {i > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-4 h-0.5 w-full ${i <= reached ? 'bg-cyan-500' : 'bg-slate-200'}`} />}
                <span className={`relative flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${i < reached ? 'bg-cyan-500 text-white' : i === reached ? 'bg-white text-cyan-700 ring-4 ring-cyan-200' : 'bg-slate-100 text-slate-400'}`}>{i < reached ? <Check aria-hidden="true" className="h-4 w-4" /> : i + 1}</span>
                <span className={`text-xs font-semibold ${i <= reached ? 'text-slate-900' : 'text-slate-400'}`}>{label(s)}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          {order.open_exceptions.length > 0 && (
            <section className={`${card} !border-rose-200 !bg-rose-50/40`}>
              <h2 className="flex items-center gap-2 font-portal-heading text-lg font-bold text-rose-700"><AlertTriangle aria-hidden="true" className="h-5 w-5" />Open exceptions</h2>
              <ul className="mt-2 space-y-3 text-sm">
                {order.open_exceptions.map((x) => (
                  <li key={x.id}>
                    <p className="font-semibold text-slate-900">{x.kind.replace(/_/g, ' ')}{x.detail ? <span className="font-normal text-slate-600">: {x.detail}</span> : null}</p>
                    {canProcess && (
                      <form action={resolveExceptionAction} className="mt-2 flex flex-wrap items-center gap-2">
                        {hidden}<input type="hidden" name="id" value={x.id} />
                        <input name="resolution" required maxLength={300} placeholder="Resolution note (required)" aria-label="Resolution note" className={`${input} max-w-sm`} />
                        <button type="submit" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-cyan-300">Mark resolved</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className={card}>
            <h2 className="font-portal-heading text-lg font-bold text-slate-900">Items <span className="font-normal text-slate-500">({units.toLocaleString('en-US')} units)</span></h2>
            <ul className="mt-2 divide-y divide-slate-100 text-sm">
              {order.lines.map((l) => <li key={l.sku} className="flex justify-between gap-3 py-3"><span className="font-semibold text-slate-900">{l.sku}</span><span className="tabular-nums text-slate-700">{l.quantity.toLocaleString('en-US')}</span></li>)}
            </ul>
            {reservations.length > 0 && (
              <div className="mt-4 overflow-x-auto rounded-xl bg-slate-50 p-3">
                <p className="mb-1 text-xs font-semibold text-slate-600">Pick list (first expiry first)</p>
                <table className="w-full text-left text-xs">
                  <thead><tr className="text-slate-500"><th scope="col" className="py-1">Location</th><th scope="col">SKU</th><th scope="col">Lot</th><th scope="col" className="text-right">Qty</th><th scope="col" className="text-right">State</th></tr></thead>
                  <tbody>{reservations.map((r, i) => <tr key={i} className="border-t border-slate-200 text-slate-800"><td className="py-1.5 font-semibold">{r.location}</td><td>{r.external_sku}</td><td>{r.lot_number}</td><td className="text-right tabular-nums">{r.qty}</td><td className="text-right capitalize text-slate-500">{r.status}</td></tr>)}</tbody>
                </table>
              </div>
            )}
          </section>
          <section className={card}>
            <h2 className="font-portal-heading text-lg font-bold text-slate-900">History</h2>
            {order.events.length === 0 ? <p className="mt-2 text-sm text-slate-500">No status changes yet.</p> : (
              <ol className="mt-3 space-y-3 border-l-2 border-slate-100 pl-5">
                {[...order.events].reverse().map((e, i) => (
                  <li key={i} className="relative flex flex-wrap justify-between gap-2 text-sm">
                    <span aria-hidden="true" className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white ring-2 ${i === 0 ? 'bg-cyan-500 ring-cyan-100' : 'bg-slate-300 ring-slate-100'}`} />
                    <span className="font-semibold text-slate-900">{label(e.to_status)}</span><span className="text-xs text-slate-500">{e.at.slice(0, 16).replace('T', ' ')} UTC · {e.actor_kind.replace(/_/g, ' ')}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
        <div className="space-y-5">
          <section className={card}>
            <h2 className="font-portal-heading text-lg font-bold text-slate-900">Next step</h2>
            {order.sandbox ? <p className="mt-2 text-sm text-slate-500">Sandbox orders are for testing only and cannot be processed.</p>
              : !canProcess ? <p className="mt-2 text-sm text-slate-500">Your role can view this order but not process it.</p>
              : !next ? <p className="mt-2 text-sm text-slate-500">This order is in a final state.</p> : (
              <form key={order.status} action={transitionAction} className="mt-3 space-y-3">
                {hidden}<input type="hidden" name="to" value={next.to} />
                {next.to === 'shipped' && (
                  <>
                    <label className="block"><span className={lab}>Carrier</span><SuggestField name="carrier" required maxLength={60} className={input} placeholder="UPS" suggestions={['UPS', 'USPS', 'FedEx', 'DHL']} /></label>
                    <label className="block"><span className={lab}>Service (optional)</span><input name="service" maxLength={60} className={input} placeholder="Ground" /></label>
                    <label className="block"><span className={lab}>Tracking number</span><input name="trackingNumber" required maxLength={80} className={input} /></label>
                    <p className="text-xs text-slate-500">Shipping removes the reserved units from stock and tells the customer (and their webhook) the order is in transit.</p>
                  </>
                )}
                <button type="submit" className={primary}>{next.label}</button>
              </form>
            )}
            {canProcess && canStaffCancel(order.status) && (
              <DialogButton label="Cancel order" title="Cancel order" description="Releases any reserved stock. The customer is emailed the reason." className="mt-3 w-full justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-rose-300 hover:text-rose-600">
                <form action={transitionAction} className="space-y-3">
                  {hidden}<input type="hidden" name="to" value="cancelled" />
                  <label className="block"><span className={lab}>Reason (required, the customer sees it)</span><input name="reason" required maxLength={300} className={input} /></label>
                  <button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Cancel order</button>
                </form>
              </DialogButton>
            )}
          </section>
          <section className={card}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-portal-heading text-lg font-bold text-slate-900"><MapPin aria-hidden="true" className="h-5 w-5 text-cyan-600" />Ship to</h2>
              <CopyButton text={address.join('\n')} label="Copy address" />
            </div>
            <address className="mt-2 text-sm not-italic text-slate-700">{address.map((v, i) => <div key={i}>{v}</div>)}</address>
          </section>
          {order.shipment && (
            <section className={card}>
              <h2 className="flex items-center gap-2 font-portal-heading text-lg font-bold text-slate-900"><Truck aria-hidden="true" className="h-5 w-5 text-cyan-600" />Shipment</h2>
              <p className="mt-2 text-sm text-slate-700">{order.shipment.carrier}{order.shipment.service ? ` ${order.shipment.service}` : ''}</p>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">{order.shipment.tracking_number}<CopyButton text={order.shipment.tracking_number} label="Copy tracking number" /></p>
              <p className="text-xs text-slate-500">Shipped {order.shipment.shipped_at.slice(0, 10)}{order.shipment.delivered_at ? ` · delivered ${order.shipment.delivered_at.slice(0, 10)}` : ''}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
