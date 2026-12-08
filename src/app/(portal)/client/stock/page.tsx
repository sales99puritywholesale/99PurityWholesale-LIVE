import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Layers, Package, PackageCheck, Plus, Truck, type LucideIcon } from 'lucide-react';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { catalogList, getMyOrganizations } from '@/lib/portal/commerce/server';
import { onboardingGet } from '@/lib/portal/onboarding/server';
import { inboundList, stockList } from '@/lib/portal/inventory/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { lineProduct, productImage } from '@/lib/portal/product-image';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { CountUp, Reveal } from '@/components/portal/admin/motion';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { AnnounceForm } from '@/components/portal/client/announce-form';
import { InboundCard, StockCard } from '@/components/portal/client/inventory-board';
import { cancelInboundAction, createInboundAction } from './actions';

export const metadata: Metadata = { title: portalCopy.client.modules.inventory.title };

const CARD = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

function Stat({ icon: Icon, tint, title, value }: { icon: LucideIcon; tint: string; title: string; value: number }) {
  return (
    <div className={`${CARD} flex h-full items-center gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tint}`}><Icon aria-hidden="true" className="h-6 w-6" /></span>
      <div><p className="font-portal-heading text-2xl font-extrabold text-slate-900"><CountUp value={value} kind="int" /></p><p className="text-sm text-slate-600">{title}</p></div>
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/stock');
  const t = portalCopy.client.modules.inventory;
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
  const [stock, inbound, setup, catalog] = await Promise.all([stockList(org.id), inboundList(org.id), onboardingGet(org.id), catalogList(org.id)]);
  const approved = setup.ok ? setup.data.state.mappings.filter((m) => m.status === 'approved') : [];
  const canEdit = inbound.ok && inbound.data.can_edit;
  const items = stock.ok ? stock.data.items : [];
  const receipts = inbound.ok ? inbound.data.receipts : [];
  // a picture for each of the customer's products that is also in our catalog; private-label products get the drawn vial
  const picture = (name: string | null) => { const p = name && catalog.ok ? lineProduct(name, catalog.data.items) : undefined; return p ? productImage(p.slug) : undefined; };
  const images = Object.fromEntries(items.flatMap((i) => (picture(i.product_name) ? [[i.sku_mapping_id, picture(i.product_name)!]] : [])));
  const bySku = Object.fromEntries(items.map((i) => [i.external_sku, { name: [i.product_name, i.spec].filter(Boolean).join(' '), image: picture(i.product_name) }]));
  const total = (k: 'on_hand' | 'reserved' | 'available') => items.reduce((n, i) => n + i[k], 0);
  const announce = canEdit && inbound.ok && inbound.data.warehouse_ready && approved.length > 0;
  const why = !canEdit ? 'Only an organization owner can announce inbound shipments.'
    : inbound.ok && !inbound.data.warehouse_ready ? 'The warehouse is not set up yet, so shipments cannot be announced for now.'
      : 'Shipments can be announced once a product has been approved in your fulfillment setup.';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/client" />
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/client" className="hover:text-slate-900">Customer Portal</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{t.title}</span></nav>
          <h1 className="mt-2 font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
          <p className="text-[15px] text-slate-500">{t.description} Organization: {org.name}.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/client/fulfillment/orders?org=${org.id}`} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"><Truck aria-hidden="true" className="h-4 w-4 text-cyan-600" />Fulfillment orders</Link>
          {announce && (
            <DialogButton key={receipts.length} label="Announce Shipment" icon={<Plus aria-hidden="true" className="h-4 w-4" />} title="Announce a shipment" description="Units count as stock only after our warehouse receives them."
              className="rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5">
              <AnnounceForm organizationId={org.id} action={createInboundAction} products={approved.map((m) => ({ id: m.id, label: `${m.product_name ?? ''} ${m.spec ?? ''} (${m.external_sku})` }))} />
            </DialogButton>
          )}
        </div>
      </Reveal>
      {!stock.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(stock.code)}</p>}
      {!announce && <p className="rounded-2xl bg-white px-5 py-3.5 text-sm text-slate-600 shadow-sm">{why}</p>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Reveal delay={0.04}><Stat icon={Package} tint="bg-sky-100 text-sky-600" title="Total On Hand" value={total('on_hand')} /></Reveal>
        <Reveal delay={0.08}><Stat icon={Layers} tint="bg-violet-100 text-violet-600" title="Reserved" value={total('reserved')} /></Reveal>
        <Reveal delay={0.12}><Stat icon={PackageCheck} tint="bg-emerald-100 text-emerald-600" title="Available" value={total('available')} /></Reveal>
      </div>

      <Reveal delay={0.1}><StockCard items={items} images={images} today={new Date().toISOString().slice(0, 10)} /></Reveal>
      <InboundCard receipts={receipts} bySku={bySku} organizationId={org.id} canEdit={canEdit} cancel={cancelInboundAction} />
    </div>
  );
}
