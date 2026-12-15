'use client';

import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import { Check, Eye, LayoutGrid, List, Loader2, Minus, Plus, Search, ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import * as ReactDom from 'react-dom';
import type { CatalogItem } from '@/lib/portal/commerce/server';
import { formatUsd } from '@/lib/portal/commerce/pricing';
import { cn } from '@/lib/portal/utils';
import { Select } from '../ui/select';
import { Vial } from './vial';
import { useCartAction, type CartAction } from './use-cart-action';
import { packLabel, sizeChip } from '@/lib/portal/pack-label';

const PAGE = 24;
type Sort = 'name' | 'low' | 'high';
type View = 'grid' | 'list';
const VIEW_KEY = '99pw:shop-view';

const cheapest = (p: CatalogItem) => Math.min(...p.variants.flatMap((v) => (v.unit_cents === null ? [] : [v.unit_cents])), Number.MAX_SAFE_INTEGER);

// the render tests run on a React without useFormStatus; Next.js always has it
const useStatus: () => { pending: boolean } = ReactDom.useFormStatus ?? (() => ({ pending: false }));

export function AddButton({ inCart, iconOnly = false }: { inCart: boolean; iconOnly?: boolean }) {
  const { pending } = useStatus();
  const label = pending ? 'Saving…' : inCart ? 'Update cart' : 'Add to cart';
  return (
    <button type="submit" disabled={pending} {...(iconOnly ? { 'aria-label': label, title: label } : {})} className={cn(iconOnly ? 'w-9 shrink-0 rounded-full sm:w-11' : 'flex-1 gap-2 rounded-xl', 'flex h-11 items-center justify-center bg-gradient-to-r from-cyan-500 to-sky-500 text-sm font-semibold text-white shadow-md shadow-cyan-500/25 transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60', iconOnly && 'max-sm:h-9')}>
      {pending && iconOnly ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <ShoppingCart aria-hidden="true" className="h-4 w-4" />}{iconOnly ? null : label}
    </button>
  );
}

function Card({ product: p, organizationId, image, cart, action, index, list }: { list: boolean; product: CatalogItem; organizationId: string; image: string | undefined; cart: Readonly<Record<string, number>>; action: CartAction; index: number }) {
  const reduce = useReducedMotion();
  const { submit, toast } = useCartAction(action);
  const [chosen, setChosen] = useState(() => (p.variants.find((v) => v.unit_cents !== null) ?? p.variants[0])?.variant_id);
  const v = p.variants.find((x) => x.variant_id === chosen) ?? p.variants[0];
  const inCart = v ? (cart[v.variant_id] ?? 0) : 0;
  const [qty, setQty] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);
  const value = qty ?? String(inCart || 1);
  const step = (d: number) => setQty(String(Math.min(10000, Math.max(1, (Number(value) || 0) + d))));
  const sellable = !!v && v.unit_cents !== null && p.available;
  return (
    <motion.article initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: Math.min(index % PAGE, 11) * 0.04, ease: [0.16, 1, 0.3, 1] }}
      className={cn(list && 'sm:flex-row', "group flex flex-col overflow-hidden rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(16,24,40,0.12)]")}>
      <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-sky-50 to-white sm:h-56 sm:p-4', list ? 'h-56 p-4' : 'h-36 p-2', list && 'sm:h-auto sm:min-h-44 sm:w-44 sm:shrink-0')}>
        <Link href={`/client/shop/${p.slug}?org=${organizationId}`} aria-label={`View ${p.name}`} className="absolute inset-0 z-10" />
        {image && !broken
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={`/product-images/${encodeURI(image)}`} alt={p.name} loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
          : <Vial name={p.name} {...(v ? { spec: v.spec } : {})} className="h-full w-auto transition-transform duration-500 group-hover:scale-105" />}
        {Object.keys(cart).some((id) => p.variants.some((x) => x.variant_id === id)) && <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700"><Check aria-hidden="true" className="h-3.5 w-3.5" />In cart</span>}
      </div>
      <div className={cn('flex min-w-0 flex-1 flex-col sm:p-4', list ? 'p-4' : 'p-2.5', list && 'lg:flex-row lg:items-center lg:gap-6')}>
        <div className="min-w-0 flex-1">
        <h2 className={cn('break-words font-portal-heading font-bold leading-snug text-slate-900 sm:text-lg', list ? 'text-lg' : 'text-[15px]')}><Link href={`/client/shop/${p.slug}?org=${organizationId}`} className="hover:text-cyan-700">{p.name}</Link></h2>
        <p className={cn('text-xs text-slate-500', !list && 'break-words max-sm:text-[10px]')}>{[v?.sku, p.cas ? `CAS ${p.cas}` : null].filter(Boolean).join(' · ')}</p>
        {p.description && <p className={cn('mt-2 line-clamp-2 text-sm text-slate-500', !list && 'max-sm:hidden')}>{p.description}</p>}
        <div role="group" aria-label={`Sizes of ${p.name}`} className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
          {p.variants.map((x) => (
            <button key={x.variant_id} type="button" aria-pressed={x.variant_id === v?.variant_id} onClick={() => { setChosen(x.variant_id); setQty(null); }}
              className={cn('rounded-full border px-2 py-1 text-[11px] font-semibold transition-all sm:px-3 sm:text-xs', x.variant_id === v?.variant_id ? 'border-cyan-500 bg-cyan-50 text-cyan-800' : 'border-slate-200 text-slate-600 hover:border-cyan-300')}>
              {sizeChip(x.spec)}{x.unit_cents === null ? ' · Price on request' : ''}
            </button>
          ))}
        </div>
        </div>
        <div className={cn('mt-auto pt-4', list && 'lg:mt-0 lg:w-72 lg:shrink-0 lg:pt-0')}>
          <p className={cn('font-portal-heading font-extrabold text-slate-900 sm:text-2xl', list ? 'text-2xl' : 'text-xl')}>{!v || v.unit_cents === null ? 'Price on request' : formatUsd(v.unit_cents)}</p>
          <p className="text-xs font-semibold text-slate-500">{v && v.unit_cents !== null ? packLabel(v.spec) : ''}</p>
          {sellable ? (
            <form action={submit} className="mt-3 flex items-center gap-1.5 sm:gap-2">
              <input type="hidden" name="organizationId" value={organizationId} />
              <input type="hidden" name="variantId" value={v.variant_id} />
              <div className="flex h-11 min-w-0 flex-1 items-center justify-between rounded-full border border-slate-200 max-sm:h-9">
                <button type="button" onClick={() => step(-1)} aria-label={`Less of ${p.name}`} className="flex h-full w-8 shrink-0 items-center justify-center text-slate-500 hover:text-cyan-700 sm:w-10"><Minus aria-hidden="true" className="h-3.5 w-3.5" /></button>
                <input name="quantity" type="number" min={1} max={10000} value={value} onChange={(e) => setQty(e.target.value)} aria-label={`Quantity for ${p.name} ${v.spec}`}
                  className="w-full min-w-0 bg-transparent text-center text-sm font-semibold text-slate-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
                <button type="button" onClick={() => step(1)} aria-label={`More of ${p.name}`} className="flex h-full w-8 shrink-0 items-center justify-center text-slate-500 hover:text-cyan-700 sm:w-10"><Plus aria-hidden="true" className="h-3.5 w-3.5" /></button>
              </div>
              <AddButton inCart={inCart > 0} iconOnly />
            </form>
          ) : <p className="mt-3 flex h-11 items-center justify-center rounded-full bg-slate-100 text-sm text-slate-500">Not available to order</p>}
          <Link href={`/client/shop/${p.slug}?org=${organizationId}`} className="mt-2 flex h-10 items-center justify-center gap-2 rounded-full border border-slate-200 text-[13px] font-semibold text-slate-700 transition-colors hover:border-cyan-300 hover:text-cyan-700 max-sm:h-9"><Eye aria-hidden="true" className="h-4 w-4" />View details</Link>
          <p className="mt-3 text-[11px] text-slate-400">For laboratory research use only.</p>
          {toast}
        </div>
      </div>
    </motion.article>
  );
}

/** The catalog as a grid or a list (the choice is remembered in this browser): search and sort happen in the browser over the organization's own products; prices come from the database and are never calculated here. */
export function ShopGrid({ products, organizationId, images, cart, action, initialQuery }: {
  products: readonly CatalogItem[]; organizationId: string; images: Readonly<Record<string, string>>; cart: Readonly<Record<string, number>>; action: CartAction; initialQuery: string;
}) {
  const [q, setQ] = useState(initialQuery);
  const [sort, setSort] = useState<Sort>('name');
  const [limit, setLimit] = useState(PAGE);
  const [view, setView] = useState<View>('grid');
  useEffect(() => { try { if (localStorage.getItem(VIEW_KEY) === 'list') setView('list'); } catch { /* storage unavailable: grid */ } }, []);
  const show = (v: View) => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ignore */ } };
  const needle = q.trim().toLowerCase();
  const found = products
    .filter((p) => !needle || p.name.toLowerCase().includes(needle) || p.variants.some((v) => v.sku.toLowerCase().includes(needle)))
    .sort((a, b) => (sort === 'name' ? 0 : sort === 'low' ? cheapest(a) - cheapest(b) : (cheapest(b) % Number.MAX_SAFE_INTEGER) - (cheapest(a) % Number.MAX_SAFE_INTEGER)) || a.name.localeCompare(b.name));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search products</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} maxLength={60} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Search by product name or SKU..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
        </label>
        <div className="w-52">
          <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 w-full rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700">
            <option value="name">Name A to Z</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </Select>
        </div>
        <p className="text-sm text-slate-500" aria-live="polite">{found.length} product{found.length === 1 ? '' : 's'}</p>
        <div role="group" aria-label="View" className="flex rounded-full border border-slate-200 bg-white p-1">
          {([['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view']] as const).map(([v, Icon, label]) => (
            <button key={v} type="button" onClick={() => show(v)} aria-pressed={view === v} aria-label={label} title={label}
              className={cn('flex h-9 w-9 items-center justify-center rounded-full transition-all', view === v ? 'bg-cyan-600 text-white shadow' : 'text-slate-500 hover:text-cyan-700')}>
              <Icon aria-hidden="true" className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>
      {found.length === 0 ? (
        <p className="rounded-2xl bg-white px-6 py-16 text-center text-sm text-slate-500 shadow-sm">{products.length === 0 ? 'Your organization has no products assigned yet.' : 'Nothing matches your search.'}</p>
      ) : (
        <div className={view === 'list' ? 'grid gap-3' : 'grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4'}>
          {found.slice(0, limit).map((p, i) => <Card key={`${view}${p.product_id}`} list={view === 'list'} index={i} product={p} organizationId={organizationId} image={images[p.slug]} cart={cart} action={action} />)}
        </div>
      )}
      {found.length > limit && (
        <div className="text-center"><button type="button" onClick={() => setLimit(limit + PAGE)} className="rounded-full border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700">Show more ({found.length - limit} left)</button></div>
      )}
    </div>
  );
}
