import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Download, FileBadge, ShoppingCart } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { cartGet, catalogList, getMyOrganizations } from '@/lib/portal/commerce/server';
import { certificatesList } from '@/lib/portal/aftersales/server';
import { sizeImage } from '@/lib/portal/product-image';
import { englishProductText, productInfo, productRecord } from '@/lib/product-info';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { Card, QUIET } from '@/components/portal/client/kit';
import { ProductView } from '@/components/portal/client/product-view';
import { ProductDetails } from '@/components/portal/client/product-details';
import { putCartItemAction } from '../actions';
import { downloadCertificateAction } from '../../certificates/actions';

export const metadata: Metadata = { title: 'Product' };

// Website statements about kit minimums and its own buttons do not hold in the dashboard, where single units are sold.
const NOT_FOR_DASHBOARD = /minimum order|\bMOQ\b|single[- ](vial|unit)|request coa/i;

/** One product of the caller's organization: the same prices and sizes as the shop (from the database), plus its certificates of analysis. */
export default async function Page({ params, searchParams }: { params: { slug: string }; searchParams: Sp }) {
  const slug = /^[a-z0-9-]{1,100}$/.test(params.slug) ? params.slug : '';
  await requireUser(slug ? `/client/shop/${slug}` : '/client/shop');
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) redirect('/client/shop');
  const [res, cart, certs] = await Promise.all([catalogList(org.id), cartGet(org.id), certificatesList(org.id)]);
  const found = res.ok ? res.data.items.find((p) => p.slug === slug) : undefined;
  // not sold to this organization (or the list could not be read): the shop explains
  if (!found) redirect(`/client/shop?org=${org.id}`);
  // the category is not shown to customers: several category names read as health claims (portal copy rules)
  // the written information is the website's; a product the website has no page for shows what the catalog holds
  const record = productRecord(slug);
  const info = record ? productInfo(record, false, englishProductText) : null;
  const product = { ...found, category: '', description: info?.description ?? found.description };
  const details = info && {
    passport: [
      ['Compound name', found.name],
      ['CAS registry', found.cas && found.cas !== 'N/A' ? found.cas : 'N/A'],
      ['Purity grade', '≥99.0% (HPLC verified)'],
      ['Physical form', info.physicalForm],
      ['Recommended storage', info.recommendedStorage],
      ['Intended use', 'Laboratory research only'],
    ] as const,
    applicationProfile: info.applicationProfile,
    qualityAssurance: info.qualityAssurance,
    qualityLoop: info.qualityLoop,
    faqs: info.faqs.filter((f) => !NOT_FOR_DASHBOARD.test(`${f.q} ${f.a}`)),
    researchHref: `/products/${slug}/research`,
  };
  const inCart = Object.fromEntries(cart.ok ? cart.data.lines.map((l) => [l.variant_id, l.quantity]) : []);
  const images = Object.fromEntries(product.variants.flatMap((v) => { const f = sizeImage(product.slug, v.spec); return f ? [[v.variant_id, f]] : []; }));
  const certificates = certs.ok ? certs.data.certificates.filter((c) => c.status === 'published' && c.product_name === product.name) : [];
  const units = Object.values(inCart).reduce((n, v) => n + v, 0);

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/client/shop?org=${org.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-cyan-700"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Back to shop</Link>
        <Link href={`/client/cart?org=${org.id}`} className={QUIET}><ShoppingCart aria-hidden="true" className="h-4 w-4 text-cyan-600" />View cart{units ? ` (${units})` : ''}</Link>
      </div>
      <ProductView key={product.product_id} product={product} organizationId={org.id} images={images} cart={inCart} action={putCartItemAction} badges={info !== null} />
      {details && <ProductDetails data={details} />}
      {certificates.length > 0 && (
        <Card title="Certificates of analysis" icon={FileBadge}>
          <ul className="divide-y divide-slate-100">
            {certificates.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="text-sm text-slate-800">{c.title}{c.lot_number ? <span className="block text-xs text-slate-500">Lot {c.lot_number}</span> : null}</span>
                <form action={downloadCertificateAction}>
                  <input type="hidden" name="organizationId" value={org.id} />
                  <input type="hidden" name="id" value={c.id} />
                  <button type="submit" className={QUIET}><Download aria-hidden="true" className="h-4 w-4" />Download</button>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
