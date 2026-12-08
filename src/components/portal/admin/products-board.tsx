'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Archive, ChevronDown, ChevronLeft, ChevronRight, Download, ExternalLink, MoreHorizontal, Percent, Plus, RotateCcw, Search, Upload } from 'lucide-react';
import { Fragment, startTransition, useEffect, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { addVariantAction, bulkPriceAction, bulkProductStatusAction, createProductAction, setProductStatusAction, setVariantPriceAction } from '@/app/(portal)/hq-x7k4/commerce-actions';
import type { AdminProduct } from '@/lib/portal/commerce/server';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Select } from '@/components/portal/ui/select';
import { FileField, SuggestField } from '../ui/fields';
import { Vial } from '../client/vial';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const primary = 'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:opacity-40';
const quiet = 'inline-flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40';

const dollars = (c: number | null) => (c === null ? '' : (c / 100).toFixed(2));
const title = (slug: string) => slug.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());
const variantGrid = 'grid grid-cols-[7rem_minmax(0,1fr)_7.5rem_7.5rem_4.5rem] items-center gap-3';
type Item = { variantId: string; sku: string; base: string; floor: string; from: string };

/** Minimal CSV reader: quoted fields, doubled quotes, any line ending. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim()));
}

/** The website sometimes names a page after its sizes (ahk-cu-50mg-100mg), so an exact slug is tried first and then a sized one. */
const webSlug = (slug: string, thumbs: Readonly<Record<string, string>>) => (thumbs[slug] ? slug : Object.keys(thumbs).find((k) => k.startsWith(`${slug}-`) && /^\d/.test(k.slice(slug.length + 1))) ?? null);
const priceRange = (p: AdminProduct) => {
  const c = p.variants.flatMap((v) => (v.base_price_cents === null ? [] : [v.base_price_cents]));
  if (c.length === 0) return '–';
  const [lo, hi] = [Math.min(...c), Math.max(...c)];
  return lo === hi ? `$${dollars(lo)}` : `$${dollars(lo)} – $${dollars(hi)}`;
};

export function ProductsBoard({ products, thumbs }: { products: readonly AdminProduct[]; thumbs: Readonly<Record<string, string>> }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [status, setStatus] = useState<'active' | 'archived' | 'all'>('active');
  const [unpriced, setUnpriced] = useState(false);
  const [per, setPer] = useState(10);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [open, setOpen] = useState<string | null>(null);
  const [dialog, setDialog] = useState<null | { kind: 'add' } | { kind: 'variant'; product: AdminProduct } | { kind: 'percent' } | { kind: 'import' } | { kind: 'archive'; product: AdminProduct }>(null);
  useEffect(() => setPage(1), [q, cat, status, unpriced, per]);
  // a successful action changes the data; close the dialog and clear the selection
  useEffect(() => { setDialog(null); setPicked(new Set()); }, [products]);

  const missing = (p: AdminProduct) => p.variants.some((v) => v.base_price_cents === null || v.min_price_cents === null);
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const needle = q.trim().toLowerCase();
  const matches = products.filter((p) => (status === 'all' || p.status === status) && (!unpriced || missing(p))
    && (!needle || p.name.toLowerCase().includes(needle) || p.slug.includes(needle) || p.variants.some((v) => v.sku.toLowerCase().includes(needle))));
  const list = cat ? matches.filter((p) => p.category === cat) : matches;
  const pages = Math.max(1, Math.ceil(list.length / per));
  const cur = Math.min(page, pages);
  const rows = list.slice((cur - 1) * per, cur * per);
  const selected = products.filter((p) => picked.has(p.product_id));
  const allOnPage = rows.length > 0 && rows.every((p) => picked.has(p.product_id));
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n; });

  const exportCsv = () => {
    const esc = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const out = [['sku', 'base', 'floor', 'product', 'spec', 'category', 'status'],
      ...(selected.length ? selected : list).flatMap((p) => p.variants.map((v) => [v.sku, dollars(v.base_price_cents), dollars(v.min_price_cents), p.name, v.spec, p.category, p.status]))];
    const url = URL.createObjectURL(new Blob([out.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'catalog-prices.csv' });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[240px] flex-1">
          <span className="sr-only">Search products</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or SKU..." className={cn(input, 'rounded-full pl-11')} />
        </label>
        <button type="button" onClick={exportCsv} disabled={list.length === 0} className={quiet}><Download aria-hidden="true" className="h-4 w-4" />Export</button>
        <button type="button" onClick={() => setDialog({ kind: 'import' })} className={quiet}><Upload aria-hidden="true" className="h-4 w-4" />Import prices</button>
        <button type="button" onClick={() => setDialog({ kind: 'add' })} className={primary}><Plus aria-hidden="true" className="h-4 w-4" />Add product</button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select aria-label="Category" value={cat ?? ''} onChange={(e) => setCat(e.target.value || null)} className={cn(input, 'w-auto rounded-full pr-8 font-semibold')}>
          <option value="">All categories ({matches.length})</option>
          {categories.map((c) => <option key={c} value={c}>{title(c)} ({matches.filter((p) => p.category === c).length})</option>)}
        </Select>
        <div role="group" aria-label="Status" className="flex rounded-full bg-slate-100 p-1">
          {(['active', 'archived', 'all'] as const).map((x) => <button key={x} type="button" aria-pressed={status === x} onClick={() => setStatus(x)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all', status === x ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600')}>{x}</button>)}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={unpriced} onChange={(e) => setUnpriced(e.target.checked)} className="accent-cyan-600" />Missing a price</label>
      </div>

      {selected.length > 0 && (
        <motion.div initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cyan-50 px-5 py-3">
          <p className="mr-auto text-sm font-semibold text-cyan-900">{selected.length} selected</p>
          <button type="button" onClick={() => setDialog({ kind: 'percent' })} className={quiet}><Percent aria-hidden="true" className="h-4 w-4" />Change prices</button>
          {(['archived', 'active'] as const).map((to) => (
            <form key={to} action={bulkProductStatusAction}>
              <input type="hidden" name="ids" value={JSON.stringify(selected.filter((p) => p.status !== to).map((p) => p.product_id))} /><input type="hidden" name="status" value={to} />
              <button type="submit" disabled={!selected.some((p) => p.status !== to)} className={quiet}>{to === 'archived' ? <Archive aria-hidden="true" className="h-4 w-4" /> : <RotateCcw aria-hidden="true" className="h-4 w-4" />}{to === 'archived' ? 'Archive' : 'Restore'}</button>
            </form>
          ))}
          <button type="button" onClick={() => setPicked(new Set())} className="text-sm font-semibold text-slate-500 hover:text-slate-800">Clear</button>
        </motion.div>
      )}

      <section className={panel}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">Products</caption>
              <thead><tr className="border-b border-slate-100 text-slate-500">
                <th scope="col" className="w-10 px-5 py-3.5"><input type="checkbox" aria-label="Select all on this page" checked={allOnPage} onChange={() => setPicked((s) => { const n = new Set(s); rows.forEach((p) => (allOnPage ? n.delete(p.product_id) : n.add(p.product_id))); return n; })} className="accent-cyan-600" /></th>
                <th scope="col" className="px-3 py-3.5 font-semibold">Product</th>
                <th scope="col" className="px-3 py-3.5 font-semibold">Variants</th>
                <th scope="col" className="px-3 py-3.5 font-semibold">Base price</th>
                <th scope="col" className="px-3 py-3.5 font-semibold">Status</th>
                <th scope="col" className="px-5 py-3.5 text-right font-semibold">Actions</th>
              </tr></thead>
              <tbody>
                {rows.map((p) => {
                  const slug = webSlug(p.slug, thumbs);
                  const expanded = open === p.product_id;
                  return (
                    <Fragment key={p.product_id}>
                      <motion.tr initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('border-b border-slate-100 transition-colors hover:bg-cyan-50/30', (expanded || picked.has(p.product_id)) && 'bg-cyan-50/50')}>
                        <td className="px-5 py-3"><input type="checkbox" aria-label={`Select ${p.name}`} checked={picked.has(p.product_id)} onChange={() => toggle(p.product_id)} className="accent-cyan-600" /></td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                              {/* eslint-disable-next-line @next/next/no-img-element -- small local thumbnail */}
                              {slug ? <img src={`/product-images/${encodeURI(thumbs[slug]!)}`} alt="" loading="lazy" className="h-full w-full object-contain" /> : <Vial name={p.name} className="h-full w-auto" />}
                            </span>
                            <div><p className="font-semibold text-slate-900">{p.name}</p><p className="text-xs text-slate-500">{title(p.category)}</p></div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-slate-700">{p.variants.length}</td>
                        <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-900">{priceRange(p)}{missing(p) && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Price missing</span>}</td>
                        <td className="px-3 py-3"><span className={cn('rounded-full px-3 py-1 text-xs font-semibold', p.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{p.status === 'active' ? 'Active' : 'Archived'}</span></td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : p.product_id)} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700">Edit prices<ChevronDown aria-hidden="true" className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} /></button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild><button type="button" aria-label={`More actions for ${p.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-cyan-300 hover:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuItem onSelect={() => setDialog({ kind: 'variant', product: p })}><Plus aria-hidden="true" />Add variant</DropdownMenuItem>
                                {slug && <DropdownMenuItem asChild><a href={`/products/${slug}`} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />View on website</a></DropdownMenuItem>}
                                {p.status === 'active'
                                  ? <DropdownMenuItem onSelect={() => setDialog({ kind: 'archive', product: p })}><Archive aria-hidden="true" />Archive</DropdownMenuItem>
                                  : <DropdownMenuItem onSelect={() => { const f = new FormData(); f.set('productId', p.product_id); f.set('status', 'active'); startTransition(() => void setProductStatusAction(f)); }}><RotateCcw aria-hidden="true" />Restore</DropdownMenuItem>}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </motion.tr>
                      {expanded && (
                        <tr className="border-b border-slate-100 bg-slate-50/60">
                          <td />
                          <td colSpan={5} className="py-4 pl-3 pr-5">
                            <motion.div initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl space-y-2">
                              <div className={cn(variantGrid, 'text-xs font-semibold text-slate-500')}><span>Variant</span><span>SKU</span><span>Base (USD)</span><span>Floor (USD)</span><span /></div>
                              {p.variants.length === 0 && <p className="text-slate-400">No variants</p>}
                              {p.variants.map((v) => (
                                <form key={`${v.variant_id}-${v.base_price_cents}-${v.min_price_cents}`} action={setVariantPriceAction} className={variantGrid}>
                                  <input type="hidden" name="variantId" value={v.variant_id} />
                                  <span className="truncate text-slate-800">{v.spec}</span>
                                  <span className="truncate font-portal-mono text-xs text-slate-500" title={v.sku}>{v.sku}</span>
                                  <input name="base" aria-label={`Base price of ${v.sku}`} defaultValue={dollars(v.base_price_cents)} inputMode="decimal" placeholder="not set" className={cn(input, 'h-9', v.base_price_cents === null && 'border-amber-300 bg-amber-50')} />
                                  <input name="floor" aria-label={`Floor price of ${v.sku}`} defaultValue={dollars(v.min_price_cents)} inputMode="decimal" placeholder="none" className={cn(input, 'h-9', v.min_price_cents === null && 'border-amber-300 bg-amber-50')} />
                                  <button type="submit" className="rounded-full bg-cyan-600 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-700">Save</button>
                                </form>
                              ))}
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
            {list.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{products.length === 0 ? 'The catalog is empty.' : 'Nothing matches.'}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-600">
            <p className="mr-auto">Showing {list.length === 0 ? 0 : (cur - 1) * per + 1}–{Math.min(cur * per, list.length)} of {list.length} products</p>
            <label className="flex items-center gap-2">Rows per page<Select value={per} onChange={(e) => setPer(Number(e.target.value))} className="h-9 rounded-lg border border-slate-200 bg-white px-2">{[10, 25, 50].map((n) => <option key={n}>{n}</option>)}</Select></label>
            <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
            <span>Page {cur} of {pages}</span>
            <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
          </div>
      </section>

      <Dialog open={dialog !== null} onOpenChange={(o) => { if (!o) setDialog(null); }}>
        {dialog && (
          <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
            {dialog.kind === 'add' && (
              <>
                <DialogHeader><DialogTitle>Add product</DialogTitle><DialogDescription>It appears in the wholesale catalog once you assign it to organizations. It is not added to the public website.</DialogDescription></DialogHeader>
                <form action={createProductAction} className="space-y-3">
                  <label className="block"><span className={lab}>Name</span><input name="name" required maxLength={200} className={input} /></label>
                  <label className="block"><span className={lab}>Category</span><SuggestField name="category" required maxLength={60} placeholder="Choose below or type a new one" className={input} suggestions={categories} labelFor={Object.fromEntries(categories.map((c) => [c, title(c)]))} /></label>
                  <VariantFields />
                  <button type="submit" className={cn(primary, 'w-full')}>Add product</button>
                </form>
              </>
            )}
            {dialog.kind === 'variant' && (
              <>
                <DialogHeader><DialogTitle>Add variant to {dialog.product.name}</DialogTitle><DialogDescription>A new size or pack with its own SKU and prices.</DialogDescription></DialogHeader>
                <form action={addVariantAction} className="space-y-3">
                  <input type="hidden" name="productId" value={dialog.product.product_id} />
                  <VariantFields />
                  <button type="submit" className={cn(primary, 'w-full')}>Add variant</button>
                </form>
              </>
            )}
            {dialog.kind === 'archive' && (
              <>
                <DialogHeader><DialogTitle>Archive {dialog.product.name}?</DialogTitle><DialogDescription>Customers can no longer order it. You can restore it later.</DialogDescription></DialogHeader>
                <form action={setProductStatusAction}><input type="hidden" name="productId" value={dialog.product.product_id} /><input type="hidden" name="status" value="archived" /><button type="submit" className="w-full rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Archive product</button></form>
              </>
            )}
            {dialog.kind === 'percent' && <PercentForm products={selected} />}
            {dialog.kind === 'import' && <ImportForm products={products} />}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

function VariantFields() {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label><span className={lab}>Variant (size)</span><input name="spec" required maxLength={60} placeholder="10mg×10" className={input} /></label>
      <label><span className={lab}>SKU</span><input name="sku" required maxLength={64} placeholder="BPC-157-10MGX10" className={cn(input, 'uppercase')} /></label>
      <label><span className={lab}>Base (USD)</span><input name="base" inputMode="decimal" placeholder="optional" className={input} /></label>
      <label><span className={lab}>Floor (USD)</span><input name="floor" inputMode="decimal" placeholder="optional" className={input} /></label>
    </div>
  );
}

/** Both ways of changing many prices show every change before it is applied. */
function Review({ items }: { items: readonly Item[] }) {
  return (
    <form action={bulkPriceAction} className="mt-3 space-y-3">
      <input type="hidden" name="items" value={JSON.stringify(items.map(({ variantId, base, floor }) => ({ variantId, base, floor })))} />
      {items.length > 0 && (
        <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100 text-xs">
          {items.map((i) => <li key={i.variantId} className="flex justify-between gap-3 px-3 py-2"><span className="truncate font-portal-mono text-slate-600">{i.sku}</span><span className="whitespace-nowrap text-slate-500">{i.from} → <b className="text-slate-900">{i.base || '–'} / {i.floor || '–'}</b></span></li>)}
        </ul>
      )}
      <p className="text-xs text-slate-500">Shown as base / floor. New prices apply to future orders only.</p>
      <button type="submit" disabled={items.length === 0 || items.length > 500} className={cn(primary, 'w-full')}>Apply {items.length} price {items.length === 1 ? 'change' : 'changes'}</button>
    </form>
  );
}

function PercentForm({ products }: { products: readonly AdminProduct[] }) {
  const [pct, setPct] = useState('');
  const [floor, setFloor] = useState(true);
  const n = Number(pct);
  const valid = pct.trim() !== '' && Number.isFinite(n) && n > -100 && n <= 1000 && n !== 0;
  const move = (c: number | null, apply: boolean) => dollars(c === null || !apply ? c : Math.max(1, Math.round(c * (1 + n / 100))));
  const items: Item[] = !valid ? [] : products.flatMap((p) => p.variants.filter((v) => v.base_price_cents !== null).map((v) => ({
    variantId: v.variant_id, sku: v.sku, base: move(v.base_price_cents, true), floor: move(v.min_price_cents, floor), from: `${dollars(v.base_price_cents)} / ${dollars(v.min_price_cents) || '–'}`,
  })));
  return (
    <>
      <DialogHeader><DialogTitle>Change prices</DialogTitle><DialogDescription>Raise or lower the selected products by a percentage. Use a minus sign to lower.</DialogDescription></DialogHeader>
      <label className="block"><span className={lab}>Percentage</span><input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" placeholder="5 or -10" className={input} /></label>
      <label className="mt-3 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={floor} onChange={(e) => setFloor(e.target.checked)} className="accent-cyan-600" />Change the floor price too</label>
      <Review items={items} />
    </>
  );
}

function ImportForm({ products }: { products: readonly AdminProduct[] }) {
  const [state, setState] = useState<{ items: Item[]; notes: string[] }>({ items: [], notes: [] });
  const read = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_000_000) return setState({ items: [], notes: ['The file is larger than 1 MB.'] });
    const [head, ...body] = parseCsv((await file.text()).replace(/^﻿/, ''));
    const at = (name: string) => (head ?? []).findIndex((h) => h.trim().toLowerCase() === name);
    const [s, b, f] = [at('sku'), at('base'), at('floor')];
    if (s < 0 || b < 0 || f < 0) return setState({ items: [], notes: ['The first row needs the columns sku, base and floor. Export first to get the right layout.'] });
    const bySku = new Map(products.flatMap((p) => p.variants.map((v) => [v.sku, v] as const)));
    const found = new Map<string, Item>();
    const unknown: string[] = [];
    let bad = 0;
    for (const r of body) {
      const sku = (r[s] ?? '').trim().toUpperCase();
      const v = bySku.get(sku);
      if (!v) { unknown.push(sku); continue; }
      const [base, floor] = [r[b], r[f]].map((x) => (x ?? '').replace(/[$,\s]/g, ''));
      if (![base!, floor!].every((x) => x === '' || (/^\d+(\.\d{1,2})?$/.test(x) && Number(x) > 0))) { bad++; continue; }
      const next = [base!, floor!].map((x) => (x === '' ? '' : Number(x).toFixed(2)));
      if (next[0] === dollars(v.base_price_cents) && next[1] === dollars(v.min_price_cents)) continue;
      found.set(sku, { variantId: v.variant_id, sku, base: next[0]!, floor: next[1]!, from: `${dollars(v.base_price_cents) || '–'} / ${dollars(v.min_price_cents) || '–'}` });
    }
    setState({ items: [...found.values()], notes: [
      ...(unknown.length ? [`${unknown.length} unknown SKU(s) skipped: ${unknown.slice(0, 5).join(', ')}`] : []),
      ...(bad ? [`${bad} row(s) with an unreadable price skipped.`] : []),
      ...(found.size === 0 ? ['No price changes found in this file.'] : []),
    ] });
  };
  return (
    <>
      <DialogHeader><DialogTitle>Import prices</DialogTitle><DialogDescription>Export the catalog, edit the base and floor columns, then upload the CSV. An empty cell clears that price.</DialogDescription></DialogHeader>
      <FileField accept=".csv,text/csv" aria-label="CSV file" onChange={(e) => void read(e.target.files?.[0])} />
      {state.notes.map((x) => <p key={x} className="mt-2 text-xs text-amber-700">{x}</p>)}
      <Review items={state.items} />
    </>
  );
}
