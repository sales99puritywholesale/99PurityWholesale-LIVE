'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUp, Boxes, Building2, Check, ChevronDown, ChevronLeft, ChevronRight, Download, MapPin, MoreHorizontal, Plus, Search, SlidersHorizontal, Warehouse } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { adjustAction, saveLocationAction, saveWarehouseAction } from '@/app/(portal)/hq-x7k4/inventory-actions';
import type { AdminStockRow, MovementRow, WarehouseRow } from '@/lib/portal/inventory/server';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Reveal } from './motion';
import { Select } from '@/components/portal/ui/select';

const PAGE = 8;
const REASONS = ['Count correction', 'Damaged', 'Expired and removed', 'Lost or missing', 'Found stock'] as const;
const KIND: Record<string, string> = { receiving: 'Receiving', storage: 'Storage', pick: 'Pick', quarantine: 'Quarantine' };
const STATE = {
  ok: { label: 'In stock', cls: 'bg-emerald-100 text-emerald-700' }, soon: { label: 'Expiring soon', cls: 'bg-amber-100 text-amber-700' },
  expired: { label: 'Expired', cls: 'bg-rose-100 text-rose-700' }, quarantine: { label: 'Quarantine', cls: 'bg-violet-100 text-violet-700' }, none: { label: 'Nothing available', cls: 'bg-slate-100 text-slate-600' },
} as const;
const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const primary = 'h-11 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:opacity-50';
const chip = 'inline-flex rounded-lg bg-cyan-50 px-2 py-0.5 text-xs font-semibold text-cyan-700';

const keyOf = (r: AdminStockRow) => `${r.sku_mapping_id}|${r.lot_id}|${r.location_id}`;
const stateOf = (r: AdminStockRow, today: string): keyof typeof STATE => {
  if (r.location_kind === 'quarantine') return 'quarantine';
  if (r.expires_on && r.expires_on < today) return 'expired';
  if (r.on_hand - r.reserved <= 0) return 'none';
  return r.expires_on && Date.parse(r.expires_on) - Date.parse(today) <= 30 * 86_400_000 ? 'soon' : 'ok';
};
/** Expired and quarantined units are never available to ship. */
const available = (r: AdminStockRow, today: string) => { const s = stateOf(r, today); return s === 'expired' || s === 'quarantine' ? 0 : r.on_hand - r.reserved; };

function Picker({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly (readonly [id: string, label: string])[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100">
          {value === 'all' ? label : options.find(([id]) => id === value)?.[1]}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="max-h-72 w-56 overflow-auto p-1.5">
        {[['all', `All`] as const, ...options].map(([id, text]) => (
          <button key={id} type="button" onClick={() => { onChange(id); setOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100">
            {text}{id === value && <Check aria-hidden="true" className="h-4 w-4 text-cyan-600" />}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function Correction({ r, adjustKey }: { r: AdminStockRow; adjustKey: string }) {
  const [reason, setReason] = useState<string>(REASONS[0]);
  const [detail, setDetail] = useState('');
  const other = reason === 'Other';
  return (
    <form action={adjustAction} className="mt-3 space-y-3">
      <input type="hidden" name="skuMappingId" value={r.sku_mapping_id} /><input type="hidden" name="lotId" value={r.lot_id} /><input type="hidden" name="locationId" value={r.location_id} />
      <input type="hidden" name="idempotencyKey" value={adjustKey} />
      <input type="hidden" name="reason" value={other ? detail : detail ? `${reason}: ${detail}` : reason} />
      <div className="grid grid-cols-2 gap-3">
        <label><span className={lab}>Correction (+/- units)</span><input name="delta" type="number" step="1" required placeholder="-2" className={input} /></label>
        <label><span className={lab}>Reason</span><Select value={reason} onChange={(e) => setReason(e.target.value)} className={input}>{[...REASONS, 'Other'].map((x) => <option key={x}>{x}</option>)}</Select></label>
      </div>
      <label className="block"><span className={lab}>{other ? 'Describe the reason (required)' : 'Note (optional)'}</span><input value={detail} onChange={(e) => setDetail(e.target.value)} required={other} maxLength={250} className={input} /></label>
      <button type="submit" className={cn(primary, 'w-full')}>Adjust stock</button>
    </form>
  );
}

/** Stock table, ledger, the correction panel and warehouse setup. Every figure comes from the database. */
export function InventoryBoard({ stock, moves, warehouses, receipts, canAdjust, canSetup, today, adjustKey }: {
  stock: readonly AdminStockRow[]; moves: readonly MovementRow[]; warehouses: readonly WarehouseRow[]; receipts: React.ReactNode;
  canAdjust: boolean; canSetup: boolean; today: string; adjustKey: string;
}) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [org, setOrg] = useState('all');
  const [wh, setWh] = useState('all');
  const [state, setState] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [openWh, setOpenWh] = useState<string | null>(warehouses[0]?.id ?? null);
  const [adding, setAdding] = useState<string | null>(null);

  const whOf = useMemo(() => new Map(warehouses.flatMap((w) => w.locations.map((l) => [l.id, w] as const))), [warehouses]);
  const orgs = [...new Map(stock.map((r) => [r.organization_code, `${r.organization_name} (${r.organization_code})`])).entries()];
  const list = stock.filter((r) => {
    const needle = q.trim().toLowerCase();
    return (org === 'all' || r.organization_code === org) && (wh === 'all' || whOf.get(r.location_id)?.id === wh) && (state === 'all' || stateOf(r, today) === state)
      && (!needle || [r.product_name ?? '', r.external_sku, r.internal_sku, r.lot_number, r.organization_name, r.organization_code, r.location].some((v) => v.toLowerCase().includes(needle)));
  });
  useEffect(() => setPage(1), [q, org, wh, state]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const current = stock.find((r) => keyOf(r) === selected) ?? stock[0];

  const exportCsv = () => {
    const esc = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
    const head = ['Organization', 'Product', 'SKU', 'Lot', 'Expires', 'Warehouse', 'Location', 'On hand', 'Reserved', 'Available', 'Status'];
    const body = list.map((r) => [r.organization_code, r.product_name ?? '', r.external_sku, r.lot_number, r.expires_on ?? '', whOf.get(r.location_id)?.code ?? '', r.location, r.on_hand, r.reserved, available(r, today), STATE[stateOf(r, today)].label]);
    const url = URL.createObjectURL(new Blob([[head, ...body].map((l) => l.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `stock-${today}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-5">
        {receipts}

        <Reveal delay={0.08}>
          <section className={panel}>
            <div className="flex flex-wrap items-center gap-3 p-4">
              <h2 className="mr-auto font-portal-heading text-lg font-bold text-slate-900">Stock</h2>
              <button type="button" onClick={exportCsv} disabled={list.length === 0} className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow disabled:opacity-50"><Download aria-hidden="true" className="h-4 w-4" />Export</button>
            </div>
            <div className="flex flex-wrap items-center gap-3 px-4 pb-4">
              <label className="relative min-w-[220px] flex-1">
                <span className="sr-only">Search stock</span>
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by product, SKU, lot, organization..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
              </label>
              <Picker label="Organization" value={org} onChange={setOrg} options={orgs} />
              <Picker label="Warehouse" value={wh} onChange={setWh} options={warehouses.map((w) => [w.id, w.code] as const)} />
              <Picker label="Status" value={state} onChange={setState} options={Object.entries(STATE).map(([id, s]) => [id, s.label] as const)} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <caption className="sr-only">Stock</caption>
                <thead><tr className="border-y border-slate-100 text-slate-500">
                  <th scope="col" className="px-5 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Product</th><th scope="col" className="px-3 py-3 font-semibold">Lot</th><th scope="col" className="px-3 py-3 font-semibold">Location</th>
                  <th scope="col" className="px-3 py-3 text-right font-semibold">On hand</th><th scope="col" className="px-3 py-3 text-right font-semibold">Reserved</th><th scope="col" className="px-3 py-3 text-right font-semibold">Available</th><th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr></thead>
                <tbody>
                  {list.slice((cur - 1) * PAGE, cur * PAGE).map((r) => {
                    const s = stateOf(r, today);
                    return (
                      <motion.tr key={keyOf(r)} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/40', current && keyOf(current) === keyOf(r) && canAdjust && 'bg-cyan-50/60')}>
                        <td className="px-5 py-3"><span className={chip}>{r.organization_code}</span></td>
                        <td className="px-3 py-3"><p className="font-semibold text-slate-900">{r.product_name ?? r.external_sku}</p><p className="text-xs text-slate-500">{r.external_sku}</p></td>
                        <td className="px-3 py-3 text-slate-700">{r.lot_number}<p className="text-xs text-slate-500">{r.expires_on ? `Expires ${r.expires_on}` : 'No expiry'}</p></td>
                        <td className="px-3 py-3"><span className={chip}>{r.location}</span></td>
                        <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">{r.on_hand.toLocaleString('en-US')}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-slate-700">{r.reserved.toLocaleString('en-US')}</td>
                        <td className="px-3 py-3 text-right"><span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums', STATE[s].cls)} title={STATE[s].label}>{available(r, today).toLocaleString('en-US')}</span>{s !== 'ok' && <p className="text-[11px] text-slate-500">{STATE[s].label}</p>}</td>
                        <td className="px-5 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><button type="button" aria-label={`Actions for ${r.external_sku} lot ${r.lot_number}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:border-cyan-300 hover:text-cyan-700"><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                              {canAdjust && <DropdownMenuItem onSelect={() => setSelected(keyOf(r))}><SlidersHorizontal aria-hidden="true" />Correct this stock</DropdownMenuItem>}
                              <DropdownMenuItem onSelect={() => setQ(r.external_sku)}><Search aria-hidden="true" />Show only this SKU</DropdownMenuItem>
                              <DropdownMenuItem asChild><Link href="/hq-x7k4/inventory/certificates"><Building2 aria-hidden="true" />Certificates</Link></DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
              {list.length === 0 && <p className="px-6 py-12 text-center text-sm text-slate-500">{stock.length === 0 ? 'No stock yet. Stock appears when an inbound shipment is received.' : 'No stock matches these filters.'}</p>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
              <p className="text-sm text-slate-500">{list.length === 0 ? 'Showing 0 rows' : `Showing ${(cur - 1) * PAGE + 1}–${Math.min(cur * PAGE, list.length)} of ${list.length}`}{stock.length >= 200 ? '. Only the first 200 stock rows are loaded.' : ''}</p>
              {pages > 1 && (
                <nav aria-label="Pagination" className="flex items-center gap-2">
                  <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                  <span className="text-sm text-slate-600">Page {cur} of {pages}</span>
                  <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
                </nav>
              )}
            </div>
          </section>
        </Reveal>

        <Reveal delay={0.12}>
          <section id="ledger" className={panel}>
            <h2 className="p-4 font-portal-heading text-lg font-bold text-slate-900">Recent stock movements (ledger)</h2>
            <div className="max-h-96 overflow-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <caption className="sr-only">Recent stock movements</caption>
                <thead><tr className="border-y border-slate-100 text-slate-500">
                  <th scope="col" className="px-5 py-3 font-semibold">Date & time (UTC)</th><th scope="col" className="px-3 py-3 font-semibold">Type</th><th scope="col" className="px-3 py-3 font-semibold">SKU</th><th scope="col" className="px-3 py-3 font-semibold">Organization</th><th scope="col" className="px-3 py-3 font-semibold">Lot</th><th scope="col" className="px-3 py-3 font-semibold">Location</th><th scope="col" className="px-3 py-3 text-right font-semibold">Quantity</th><th scope="col" className="px-5 py-3 font-semibold">Reference</th>
                </tr></thead>
                <tbody>
                  {moves.map((m) => (
                    <tr key={m.id} className="border-b border-slate-100 last:border-0 hover:bg-cyan-50/40">
                      <td className="whitespace-nowrap px-5 py-3 tabular-nums text-slate-700">{m.created_at.slice(0, 16).replace('T', ' ')}</td>
                      <td className="px-3 py-3"><span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize', m.qty >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700')}>{m.qty >= 0 ? <ArrowDown aria-hidden="true" className="h-3 w-3" /> : <ArrowUp aria-hidden="true" className="h-3 w-3" />}{m.movement_type.replace(/_/g, ' ')}</span></td>
                      <td className="px-3 py-3 text-slate-900">{m.external_sku}</td>
                      <td className="px-3 py-3"><span className={chip}>{m.organization_code}</span></td>
                      <td className="px-3 py-3 text-slate-700">{m.lot_number}</td>
                      <td className="px-3 py-3"><span className={chip}>{m.location}</span></td>
                      <td className={cn('px-3 py-3 text-right font-bold tabular-nums', m.qty >= 0 ? 'text-emerald-600' : 'text-rose-600')}>{m.qty > 0 ? '+' : ''}{m.qty.toLocaleString('en-US')}</td>
                      <td className="px-5 py-3 text-slate-600">{m.ref_type?.replace(/_/g, ' ') ?? '—'}{m.reason && <p className="text-xs text-slate-500">{m.reason}</p>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {moves.length === 0 && <p className="px-6 py-10 text-center text-sm text-slate-500">No movements yet.</p>}
            </div>
          </section>
        </Reveal>
      </div>

      <div className="space-y-5">
        {canAdjust && (
          <Reveal delay={0.08}>
            <section className={cn(panel, 'p-5')}>
              <h2 className="font-portal-heading text-lg font-bold text-slate-900">Stock correction</h2>
              {current ? (
                <>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={keyOf(current)} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex gap-3 rounded-xl bg-slate-50 p-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-cyan-600 shadow-sm"><Boxes aria-hidden="true" className="h-5 w-5" /></span>
                      <div className="min-w-0 text-xs text-slate-500"><p className="truncate text-sm font-bold text-slate-900">{current.organization_code}: {current.product_name ?? current.external_sku}</p><p>{current.external_sku} · Lot {current.lot_number}</p><p>{current.expires_on ? `Expires ${current.expires_on} · ` : ''}{current.location} · {current.on_hand} on hand</p></div>
                    </motion.div>
                  </AnimatePresence>
                  <Correction key={`${keyOf(current)}-${current.on_hand}`} r={current} adjustKey={adjustKey} />
                  {stock.length > 1 && <p className="mt-2 text-xs text-slate-500">To correct another item, choose it from the “…” menu in the stock table.</p>}
                </>
              ) : <p className="mt-2 text-sm text-slate-500">Nothing to correct yet.</p>}
            </section>
          </Reveal>
        )}

        <Reveal delay={0.12}>
          <section className={cn(panel, 'p-5')}>
            <h2 className="font-portal-heading text-lg font-bold text-slate-900">Warehouses and locations</h2>
            {warehouses.length === 0 && <p className="mt-2 text-sm text-slate-500">No warehouse yet. Customers cannot announce inbound shipments until one exists.</p>}
            <div className="mt-3 space-y-3">
              {warehouses.map((w) => (
                <div key={w.id} className="rounded-xl border border-slate-100">
                  <button type="button" aria-expanded={openWh === w.id} onClick={() => setOpenWh(openWh === w.id ? null : w.id)} className="flex w-full items-center gap-3 p-3.5 text-left">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><Warehouse aria-hidden="true" className="h-5 w-5" /></span>
                    <span className="flex-1"><span className="flex items-center gap-2 text-sm font-bold text-slate-900">{w.code}<span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', w.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{w.active ? 'Active' : 'Inactive'}</span></span><span className="block text-xs text-slate-500">{w.name} · {w.locations.length} location{w.locations.length === 1 ? '' : 's'}</span></span>
                    <ChevronDown aria-hidden="true" className={cn('h-4 w-4 text-slate-400 transition-transform', openWh === w.id && 'rotate-180')} />
                  </button>
                  <AnimatePresence initial={false}>
                    {openWh === w.id && (
                      <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <div className="space-y-2 px-3.5 pb-3.5">
                          {w.locations.map((l) => (
                            <div key={l.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2">
                              <MapPin aria-hidden="true" className="h-4 w-4 text-slate-400" />
                              <span className="flex-1 text-sm font-semibold text-slate-900">{l.code}<span className="block text-xs font-normal text-slate-500">{KIND[l.kind] ?? l.kind}{l.active ? '' : ' · inactive'}</span></span>
                              {canSetup && (
                                <form action={saveLocationAction}>
                                  <input type="hidden" name="id" value={l.id} /><input type="hidden" name="warehouseId" value={w.id} /><input type="hidden" name="code" value={l.code} /><input type="hidden" name="kind" value={l.kind} /><input type="hidden" name="active" value={l.active ? 'false' : 'true'} />
                                  <button type="submit" className="text-xs font-semibold text-slate-500 hover:text-cyan-700">{l.active ? 'Deactivate' : 'Activate'}</button>
                                </form>
                              )}
                            </div>
                          ))}
                          {canSetup && (adding === w.id ? (
                            <form action={saveLocationAction} className="grid grid-cols-2 gap-2 pt-1">
                              <input type="hidden" name="warehouseId" value={w.id} />
                              <label><span className={lab}>Code</span><input name="code" required maxLength={20} placeholder="A-01" className={input} /></label>
                              <label><span className={lab}>Kind</span><Select name="kind" defaultValue="storage" className={input}>{Object.entries(KIND).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</Select></label>
                              <button type="submit" className={cn(primary, 'col-span-2')}>Save location</button>
                            </form>
                          ) : <button type="button" onClick={() => setAdding(w.id)} className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700"><Plus aria-hidden="true" className="h-4 w-4" />Add location</button>)}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            {canSetup && (
              <form action={saveWarehouseAction} className="mt-4 border-t border-slate-100 pt-4">
                <p className="mb-2 text-sm font-bold text-slate-900">Add warehouse</p>
                <div className="grid grid-cols-[7rem_1fr] gap-2">
                  <label><span className={lab}>Code</span><input name="code" required maxLength={20} placeholder="TX1" className={input} /></label>
                  <label><span className={lab}>Name</span><input name="name" required maxLength={120} placeholder="Warehouse name" className={input} /></label>
                </div>
                <button type="submit" className={cn(primary, 'mt-2 w-full')}>Add warehouse</button>
              </form>
            )}
          </section>
        </Reveal>
      </div>
    </div>
  );
}
