'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Box, ChevronDown, Info, Package, Search, Truck } from 'lucide-react';
import { useState } from 'react';
import type { InboundRow, StockItem } from '@/lib/portal/inventory/server';
import { cn } from '@/lib/portal/utils';
import { Select } from '../ui/select';
import { Reveal } from '../admin/motion';
import { ProductThumb } from './product-thumb';

const CARD = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const H2 = 'flex items-center gap-3 font-portal-heading text-lg font-bold text-slate-900';
const ICON = 'flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600';
const STATUS = { expected: ['Expected', 'bg-amber-100 text-amber-700'], received: ['Received', 'bg-emerald-100 text-emerald-700'], cancelled: ['Cancelled', 'bg-slate-100 text-slate-600'] } as const;
const SOON_DAYS = 90;

const days = (expires: string, today: string) => Math.round((Date.parse(`${expires}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
const expiry = (item: StockItem, today: string) => {
  const left = item.lots.flatMap((l) => (l.expires_on ? [days(l.expires_on, today)] : []));
  if (left.some((d) => d < 0)) return ['Expired lot', 'bg-rose-100 text-rose-700'] as const;
  if (left.some((d) => d <= SOON_DAYS)) return ['Expiring soon', 'bg-amber-100 text-amber-700'] as const;
  return null;
};

function Expand({ open, children }: { open: boolean; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">{children}</motion.div>}
    </AnimatePresence>
  );
}

/** The customer's stock held in the warehouse: search, filter and the lots of each product. */
export function StockCard({ items, images, today }: { items: readonly StockItem[]; images: Readonly<Record<string, string>>; today: string }) {
  const [q, setQ] = useState('');
  const [show, setShow] = useState('all');
  const [open, setOpen] = useState<string | null>(items[0]?.lots.length ? items[0].sku_mapping_id : null);
  const needle = q.trim().toLowerCase();
  const list = items.filter((i) => (show === 'all' || (show === 'in' && i.available > 0) || (show === 'out' && i.available <= 0) || (show === 'expiry' && expiry(i, today) !== null))
    && (!needle || [i.product_name ?? '', i.external_sku, ...i.lots.map((l) => l.lot_number)].some((v) => v.toLowerCase().includes(needle))));
  const cols = 'grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_5rem_1.5rem] items-center gap-2';
  return (
    <section className={cn(CARD, 'h-full')}>
      <h2 className={H2}><span className={ICON}><Package aria-hidden="true" className="h-[18px] w-[18px]" /></span>Your stock</h2>
      {items.length === 0 ? <p className="py-10 text-center text-sm text-slate-500">No approved products yet. Complete step 1 of your fulfillment setup, then send your stock to our warehouse.</p> : (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <label className="relative min-w-[200px] flex-1">
              <span className="sr-only">Search stock</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} placeholder="Search by product, SKU or lot..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition-shadow focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
            </label>
            <div className="w-44">
              <Select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)} className="h-11 w-full rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700">
                <option value="all">All products</option>
                <option value="in">In stock</option>
                <option value="out">Out of stock</option>
                <option value="expiry">Expiry warnings</option>
              </Select>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <div className="min-w-[28rem]">
              <div className={cn(cols, 'rounded-lg bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500')}><span>Product</span><span className="text-center">On hand</span><span className="text-center">Reserved</span><span className="text-center">Available</span><span /></div>
              <ul className="divide-y divide-slate-100">
                {list.map((i) => {
                  const warn = expiry(i, today);
                  const isOpen = open === i.sku_mapping_id;
                  return (
                    <li key={i.sku_mapping_id}>
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i.sku_mapping_id)} className={cn(cols, 'w-full rounded-lg px-3 py-3 text-left transition-colors hover:bg-cyan-50/40')}>
                        <span className="flex min-w-0 items-center gap-3">
                          <ProductThumb name={i.product_name ?? i.external_sku} image={images[i.sku_mapping_id]} className="h-14 w-14" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-slate-900">{i.product_name}</span>
                            <span className="block text-xs text-slate-500">{i.spec}</span>
                            <span className="mt-1 flex flex-wrap gap-1"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">{i.external_sku}</span>{warn && <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', warn[1])}>{warn[0]}</span>}</span>
                          </span>
                        </span>
                        <span className="text-center text-sm font-semibold tabular-nums text-slate-900">{i.on_hand}</span>
                        <span className="text-center text-sm font-semibold tabular-nums text-slate-900">{i.reserved}</span>
                        <span className="text-center"><span className={cn('rounded-full px-3 py-1 text-xs font-bold tabular-nums', i.available > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>{i.available}</span></span>
                        <ChevronDown aria-hidden="true" className={cn('h-4 w-4 text-slate-400 transition-transform', isOpen && 'rotate-180')} />
                      </button>
                      <Expand open={isOpen}>
                        <ul className="mb-3 space-y-1 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                          {i.lots.length === 0 ? <li>No units in the warehouse.</li> : i.lots.map((l) => (
                            <li key={`${l.lot_number}-${l.location}`} className="flex flex-wrap items-center gap-2">
                              <Box aria-hidden="true" className="h-3.5 w-3.5 text-cyan-600" />
                              <span>Lot {l.lot_number}{l.expires_on && <span className={cn(days(l.expires_on, today) < 0 && 'font-semibold text-rose-600')}> ({days(l.expires_on, today) < 0 ? 'expired' : 'expires'} {l.expires_on})</span>}:</span>
                              <span className="font-semibold text-slate-900">{l.on_hand} at {l.location}</span>
                            </li>
                          ))}
                        </ul>
                      </Expand>
                    </li>
                  );
                })}
              </ul>
              {list.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No products match.</p>}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

type Meta = { name: string; image: string | undefined };

/** Announced shipments with what was sent and what the warehouse received. */
export function InboundCard({ receipts, bySku, organizationId, canEdit, cancel }: {
  receipts: readonly InboundRow[]; bySku: Readonly<Record<string, Meta>>; organizationId: string; canEdit: boolean; cancel: (data: FormData) => Promise<void>;
}) {
  const [open, setOpen] = useState<string | null>(receipts[0]?.id ?? null);
  const cols = 'grid grid-cols-[1.5rem_minmax(0,1fr)_7rem_7rem_6rem] items-center gap-2';
  return (
    <Reveal delay={0.14} className={CARD}>
      <h2 className={H2}><span className={ICON}><Truck aria-hidden="true" className="h-[18px] w-[18px]" /></span>Inbound shipments</h2>
      {receipts.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No inbound shipments yet.</p> : (
        <div className="mt-3 overflow-x-auto">
          <div className="min-w-[32rem]">
            <div className={cn(cols, 'rounded-lg bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500')}><span /><span>PO / Reference</span><span>Announced</span><span>Received</span><span>Status</span></div>
            <ul className="divide-y divide-slate-100">
              {receipts.map((r) => {
                const isOpen = open === r.id;
                return (
                  <li key={r.id}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.id)} className={cn(cols, 'w-full rounded-lg px-3 py-3 text-left text-sm transition-colors hover:bg-cyan-50/40')}>
                      <ChevronDown aria-hidden="true" className={cn('h-4 w-4 text-slate-400 transition-transform', !isOpen && '-rotate-90')} />
                      <span className="truncate font-semibold text-indigo-600">{r.reference}</span>
                      <span className="tabular-nums text-slate-700">{r.created_at.slice(0, 10)}</span>
                      <span className="tabular-nums text-slate-700">{r.received_at ? r.received_at.slice(0, 10) : '—'}</span>
                      <span><span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', STATUS[r.status][1])}>{STATUS[r.status][0]}</span></span>
                    </button>
                    <Expand open={isOpen}>
                      <ul className="mb-3 space-y-2">
                        {r.lines.map((l) => (
                          <li key={l.external_sku} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 px-3 py-2">
                            <ProductThumb name={bySku[l.external_sku]?.name ?? l.external_sku} image={bySku[l.external_sku]?.image} className="h-11 w-11" />
                            <span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-900">{l.external_sku}</span><span className="block truncate text-xs text-slate-500">{bySku[l.external_sku]?.name}</span></span>
                            <span className="text-xs text-slate-500">Announced: <span className="font-bold text-slate-900">{l.expected_units}</span></span>
                            <span className={cn('text-xs text-slate-500', l.received_units !== null && l.received_units !== l.expected_units && 'text-amber-700')}>Received: <span className="font-bold">{l.received_units ?? '—'}</span></span>
                          </li>
                        ))}
                      </ul>
                      {canEdit && r.status === 'expected' && (
                        <form action={cancel} className="mb-3 text-right">
                          <input type="hidden" name="organizationId" value={organizationId} />
                          <input type="hidden" name="id" value={r.id} />
                          <button type="submit" className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 transition-all hover:border-rose-300 hover:text-rose-600">Cancel shipment</button>
                        </form>
                      )}
                    </Expand>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      <p className="mt-3 flex items-center gap-2 rounded-xl bg-cyan-50 px-4 py-3 text-xs text-cyan-800"><Info aria-hidden="true" className="h-4 w-4 shrink-0" />Announce a shipment before you send it. Units count as stock only after our warehouse receives them.</p>
    </Reveal>
  );
}
