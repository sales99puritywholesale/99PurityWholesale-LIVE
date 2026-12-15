import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, ArrowRight, ShoppingCart } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { cartGet, catalogList, getMyOrganizations, messageFor, shippingChargeCents } from '@/lib/portal/commerce/server';
import { formatUsd, priceCart } from '@/lib/portal/commerce/pricing';
import { productImage } from '@/lib/portal/product-image';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { CountUp, Reveal } from '@/components/portal/admin/motion';
import { CartQuantity } from '@/components/portal/client/cart-quantity';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { emptyCartAction, putCartItemAction } from '../shop/actions';
import { packLabel } from '@/lib/portal/pack-label';

export const metadata: Metadata = { title: 'Cart' };

const CARD = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/cart');
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title="Cart" />
        <NoOrganization />
      </>
    );
  }
  const [res, catalog, shipping] = await Promise.all([cartGet(org.id), catalogList(org.id), shippingChargeCents()]);
  const lines = res.ok ? res.data.lines : [];
  const slugs = new Map(catalog.ok ? catalog.data.items.flatMap((p) => p.variants.map((v) => [v.sku, p.slug] as const)) : []);
  const totals = priceCart(lines.map((l) => ({ variantId: l.variant_id, quantity: l.quantity, unitCents: l.purchasable ? l.unit_cents : null })));
  const blocked = lines.some((l) => !l.purchasable);
  const units = lines.reduce((n, l) => n + l.quantity, 0);
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Cart</h1>
          <p className="text-[15px] text-slate-500">Organization: {org.name}. Prices are calculated by the server when you check out.</p>
        </div>
        <Link href={`/client/shop?org=${org.id}`} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"><ArrowLeft aria-hidden="true" className="h-4 w-4 text-cyan-600" />Continue shopping</Link>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-portal-danger">{messageFor(res.code)}</p>}
      {lines.length === 0 ? (
        <Reveal delay={0.05} className={`${CARD} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-50 text-cyan-600"><ShoppingCart aria-hidden="true" className="h-8 w-8" /></span>
          <h2 className="mt-4 font-portal-heading text-xl font-bold text-slate-900">Your cart is empty</h2>
          <Link href={`/client/shop?org=${org.id}`} className="mt-5 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5">Browse products</Link>
        </Reveal>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[1fr_22rem]">
          <Reveal delay={0.05} className={`${CARD} px-5`}>
            <ul className="divide-y divide-slate-100">
              {lines.map((l) => {
                const slug = slugs.get(l.sku);
                return (
                  <li key={l.variant_id} className="flex flex-wrap items-center gap-4 py-4">
                    <ProductThumb name={l.product_name} image={slug ? productImage(slug) : undefined} className="h-20 w-20" />
                    <div className="min-w-[10rem] flex-1">
                      <p className="font-semibold text-slate-900">{l.product_name}</p>
                      <p className="text-xs text-slate-500">{packLabel(l.spec)} · {l.sku}</p>
                      <p className="mt-1 text-sm text-slate-600">{l.unit_cents === null ? '—' : `${formatUsd(l.unit_cents)} each`}</p>
                      {!l.purchasable && <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-rose-600"><AlertTriangle aria-hidden="true" className="h-3.5 w-3.5" />No longer available or no price set: remove it to continue.</p>}
                    </div>
                    <CartQuantity organizationId={org.id} variantId={l.variant_id} quantity={l.quantity} name={`${l.product_name} ${l.spec}`} action={putCartItemAction} />
                    <p className="w-28 text-right font-portal-heading text-lg font-extrabold text-slate-900">{l.line_cents === null ? '—' : formatUsd(l.line_cents)}</p>
                  </li>
                );
              })}
            </ul>
            <form action={emptyCartAction} className="border-t border-slate-100 py-4">
              <input type="hidden" name="organizationId" value={org.id} />
              <button type="submit" className="text-sm font-semibold text-slate-500 hover:text-rose-600">Empty cart</button>
            </form>
          </Reveal>
          <Reveal delay={0.1} className={`${CARD} p-5 xl:sticky xl:top-24`}>
            <h2 className="font-portal-heading text-lg font-bold text-slate-900">Order Summary</h2>
            <dl className="mt-3 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><dt>Products</dt><dd className="font-semibold text-slate-900">{lines.length}</dd></div>
              <div className="flex justify-between"><dt>Units</dt><dd className="font-semibold text-slate-900">{units}</dd></div>
              <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold tabular-nums text-slate-900">{totals.ok ? formatUsd(totals.subtotalCents) : '—'}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd className="font-semibold tabular-nums text-slate-900">{shipping > 0 ? formatUsd(shipping) : 'Free'}</dd></div>
            </dl>
            <p className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
              <span className="text-sm text-slate-600">Total</span>
              <span className="font-portal-heading text-3xl font-extrabold text-slate-900">{totals.ok ? <><span className="sr-only">{formatUsd(totals.subtotalCents + shipping)}</span><span aria-hidden="true"><CountUp key={totals.subtotalCents + shipping} value={totals.subtotalCents + shipping} kind="money" /></span></> : '—'}</span>
            </p>
            {blocked || !totals.ok ? (
              <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">Resolve the flagged lines to check out.</p>
            ) : (
              <Link href={`/client/checkout?org=${org.id}`} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl">Checkout <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
            )}
          </Reveal>
        </div>
      )}
    </div>
  );
}
