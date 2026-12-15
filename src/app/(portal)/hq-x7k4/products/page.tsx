import type { Metadata } from 'next';
import { CheckCircle2, Package, Tag, AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminCatalogList, messageFor, shippingGet } from '@/lib/portal/commerce/server';
import { setShippingAction } from '../commerce-actions';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { ProductsBoard } from '@/components/portal/admin/products-board';
import { Reveal } from '@/components/portal/admin/motion';
import thumbs from '@/lib/portal/product-thumbs.json';

export const metadata: Metadata = { title: portalCopy.admin.modules.products.title };

function Stat({ icon, tone, value, label }: { icon: ReactNode; tone: string; value: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-sm">
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div><p className="font-portal-heading text-lg font-extrabold leading-tight text-slate-900">{value}</p><p className="text-xs text-slate-500">{label}</p></div>
    </div>
  );
}

/** Catalog and base prices. Base price and floor are cost-side data: visible to staff holding org.manage only. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/products', 'org.manage');
  const t = portalCopy.admin.modules.products;
  const [res, ship] = await Promise.all([adminCatalogList(), shippingGet()]);
  // sizes taken off sale are kept for past orders but not listed here; an archived product still shows all of its own
  const all = (res.ok ? res.data.products : []).map((p) => (p.status === 'active' ? { ...p, variants: p.variants.filter((v) => v.status === 'active') } : p));
  // a variant needs both a base and a floor price before it can be sold
  const noPrice = all.filter((p) => p.status === 'active').reduce((n, p) => n + p.variants.filter((v) => v.base_price_cents === null || v.min_price_cents === null).length, 0);
  const ic = 'h-5 w-5';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1><p className="text-[15px] text-slate-500">{t.description}</p></div>
          {res.ok && (
            <div className="flex flex-wrap gap-3">
              <Stat icon={<Package aria-hidden="true" className={ic} />} tone="bg-cyan-50 text-cyan-600" value={all.length} label="Products" />
              <Stat icon={<Tag aria-hidden="true" className={ic} />} tone={noPrice ? 'bg-amber-100 text-amber-600' : 'bg-sky-100 text-sky-600'} value={noPrice} label="Variants without price" />
              <Stat icon={noPrice ? <AlertTriangle aria-hidden="true" className={ic} /> : <CheckCircle2 aria-hidden="true" className={ic} />} tone={noPrice ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'} value={noPrice ? 'Prices needed' : 'Catalog ready'} label={noPrice ? 'Some variants cannot be sold' : 'All active variants are priced'} />
            </div>
          )}
        </div>
      </Reveal>
      <Reveal delay={0.03}>
        <form action={setShippingAction} className="flex flex-wrap items-end gap-4 rounded-2xl bg-white px-5 py-4 shadow-sm">
          <div className="mr-auto">
            <h2 className="font-portal-heading text-base font-bold text-slate-900">Shipping charge</h2>
            <p className="text-sm text-slate-500">{ship.ok ? 'Added once to every new order and shown on its invoice. Orders already placed keep the charge they were placed with. Enter 0 for free shipping.' : 'Not available yet: run the shipping SQL (p10f) on this database first.'}</p>
          </div>
          {ship.ok && (
            <>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">Per order (USD)</span>
                <span className="flex items-center rounded-xl border border-slate-200 bg-white focus-within:border-cyan-400 focus-within:ring-4 focus-within:ring-cyan-100"><span className="pl-3 text-sm text-slate-500">$</span><input name="shipping" inputMode="decimal" required defaultValue={(ship.data.shipping_cents / 100).toFixed(2)} className="h-10 w-28 bg-transparent px-2 text-sm text-slate-900 outline-none" /></span>
              </label>
              <button type="submit" className="h-10 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5">Save shipping charge</button>
            </>
          )}
        </form>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>}
      <Reveal delay={0.05}><ProductsBoard products={all} thumbs={thumbs as Record<string, string>} /></Reveal>
    </div>
  );
}
