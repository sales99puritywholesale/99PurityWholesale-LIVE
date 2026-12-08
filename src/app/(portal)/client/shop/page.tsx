import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { cartGet, catalogList, getMyOrganizations, messageFor } from '@/lib/portal/commerce/server';
import { productImage as image } from '@/lib/portal/product-image';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Reveal } from '@/components/portal/admin/motion';
import { ShopGrid } from '@/components/portal/client/shop-grid';
import { putCartItemAction } from './actions';

export const metadata: Metadata = { title: portalCopy.client.modules.shop.title };


/** Wholesale storefront of the caller's organization: assigned products only, the organization's price per variant (the base price is never sent to the browser). */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/shop');
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  const t = portalCopy.client.modules.shop;
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <NoOrganization />
      </>
    );
  }

  const [res, cart] = await Promise.all([catalogList(org.id), cartGet(org.id)]);
  // the category is deliberately NOT sent on or shown to customers: several category names read as health claims (portal copy rules)
  const products = res.ok ? res.data.items.map((p) => ({ ...p, category: '' })) : [];
  const inCart = Object.fromEntries(cart.ok ? cart.data.lines.map((l) => [l.variant_id, l.quantity]) : []);
  const images = Object.fromEntries(products.flatMap((p) => (image(p.slug) ? [[p.slug, image(p.slug)!]] : [])));
  const units = Object.values(inCart).reduce((n, v) => n + v, 0);

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Shop Products</h1>
          <p className="text-[15px] text-slate-500">{t.description} Organization: {org.name}.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {orgs.length > 1 && orgs.map((o) => <Link key={o.id} href={`/client/shop?org=${o.id}`} className={o.id === org.id ? 'rounded-full bg-cyan-600 px-4 py-2 text-sm font-semibold text-white' : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300'}>{o.code}</Link>)}
          <Link href={`/client/cart?org=${org.id}`} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
            <ShoppingCart aria-hidden="true" className="h-4 w-4 text-cyan-600" />View cart{units ? ` (${units})` : ''}
          </Link>
        </div>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-portal-danger">{messageFor(res.code)}</p>}
      <ShopGrid key={org.id} products={products} organizationId={org.id} images={images} cart={inCart} action={putCartItemAction} initialQuery={(one(searchParams.q) ?? '').slice(0, 60)} />
    </div>
  );
}
