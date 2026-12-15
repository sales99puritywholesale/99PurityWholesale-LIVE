'use client';

import { BarChart3, CircleCheck, FlaskConical, Minus, Plus, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { CatalogItem } from '@/lib/portal/commerce/server';
import { formatUsd } from '@/lib/portal/commerce/pricing';
import { cn } from '@/lib/portal/utils';
import { AddButton } from './shop-grid';
import { CARD } from './kit';
import { Vial } from './vial';
import { useCartAction, type CartAction } from './use-cart-action';
import { packLabel, sizeChip } from '@/lib/portal/pack-label';

const BADGES = [['HPLC Purity Verified', CircleCheck], ['LC-MS Mass Checked', BarChart3], ['Nitrogen Purged Stability', ShieldCheck]] as const;

/** Photo, sizes, price and add-to-cart of one product. The price shown is the database's price for the chosen size; nothing is calculated here. */
export function ProductView({ product: p, organizationId, images, cart, action, badges }: {
  product: CatalogItem; organizationId: string; images: Readonly<Record<string, string>>; cart: Readonly<Record<string, number>>; action: CartAction; badges: boolean;
}) {
  const [chosen, setChosen] = useState(() => (p.variants.find((v) => v.unit_cents !== null) ?? p.variants[0])?.variant_id);
  const v = p.variants.find((x) => x.variant_id === chosen) ?? p.variants[0];
  const inCart = v ? (cart[v.variant_id] ?? 0) : 0;
  const [qty, setQty] = useState<string | null>(null);
  const [broken, setBroken] = useState<string | null>(null);
  const value = qty ?? String(inCart || 1);
  const { submit, toast } = useCartAction(action);
  const step = (d: number) => setQty(String(Math.min(10000, Math.max(1, (Number(value) || 0) + d))));
  const image = v ? images[v.variant_id] : undefined;
  const sellable = !!v && v.unit_cents !== null && p.available;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <div className={cn(CARD, 'flex aspect-square items-center justify-center overflow-hidden bg-gradient-to-b from-sky-50 to-white p-0 sm:p-0')}>
          {image && broken !== image
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={`/product-images/${encodeURI(image)}`} alt={`${p.name} ${v?.spec ?? ''}`} onError={() => setBroken(image)} className="h-full w-full object-cover" />
            : <Vial name={p.name} {...(v ? { spec: v.spec } : {})} className="h-4/5 w-auto" />}
        </div>
        {badges && (
          <ul className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-600 sm:flex sm:justify-between sm:text-xs xl:whitespace-nowrap">
            {BADGES.map(([label, Icon]) => (
              <li key={label} className="flex flex-col items-center justify-center gap-1.5 sm:flex-row"><Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-600" />{label}</li>
            ))}
          </ul>
        )}
      </div>
      <div className="min-w-0 lg:pt-1">
        {v && <span className="inline-block rounded-lg bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">{p.name} {sizeChip(v.spec)}</span>}
        <h1 className="mt-3 break-words font-portal-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{p.name}</h1>
        <p className="mt-1 break-words text-sm text-slate-500">{[v?.sku, p.cas ? `CAS ${p.cas}` : null].filter(Boolean).join(' · ')}</p>
        {p.description && <p className="mt-4 text-sm leading-relaxed text-slate-600">{p.description}</p>}
        <p className="mt-5 text-sm font-bold text-slate-900">Size</p>
        <div role="group" aria-label={`Sizes of ${p.name}`} className="mt-2 flex flex-wrap gap-2.5">
          {p.variants.map((x) => (
            <button key={x.variant_id} type="button" aria-pressed={x.variant_id === v?.variant_id} onClick={() => { setChosen(x.variant_id); setQty(null); }}
              className={cn('min-w-28 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all', x.variant_id === v?.variant_id ? 'border-cyan-500 bg-cyan-50 text-cyan-800 ring-1 ring-cyan-500' : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-300')}>
              {sizeChip(x.spec)}{x.unit_cents === null ? ' · Price on request' : ''}
            </button>
          ))}
        </div>
        <p className="mt-5 font-portal-heading text-3xl font-extrabold text-slate-900">{!v || v.unit_cents === null ? 'Price on request' : formatUsd(v.unit_cents)}</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">{v && v.unit_cents !== null ? packLabel(v.spec) : ''}</p>
        {sellable ? (
          <form action={submit} className="mt-3 flex flex-wrap items-center gap-3">
            <input type="hidden" name="organizationId" value={organizationId} />
            <input type="hidden" name="variantId" value={v.variant_id} />
            <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-white">
              <button type="button" onClick={() => step(-1)} aria-label={`Less of ${p.name}`} className="flex h-full w-11 items-center justify-center text-slate-500 hover:text-cyan-700"><Minus aria-hidden="true" className="h-4 w-4" /></button>
              <input name="quantity" type="number" min={1} max={10000} value={value} onChange={(e) => setQty(e.target.value)} aria-label={`Quantity for ${p.name} ${v.spec}`}
                className="w-12 bg-transparent text-center text-sm font-semibold text-slate-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
              <button type="button" onClick={() => step(1)} aria-label={`More of ${p.name}`} className="flex h-full w-11 items-center justify-center text-slate-500 hover:text-cyan-700"><Plus aria-hidden="true" className="h-4 w-4" /></button>
            </div>
            <div className="flex min-w-[180px] flex-1"><AddButton inCart={inCart > 0} /></div>
          </form>
        ) : <p className="mt-3 flex h-11 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500">Not available to order</p>}
        <p className="mt-4 flex items-center gap-3 rounded-xl bg-cyan-50 px-4 py-3 text-sm text-slate-700"><FlaskConical aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-700" />For laboratory research use only.</p>
        {toast}
      </div>
    </div>
  );
}
