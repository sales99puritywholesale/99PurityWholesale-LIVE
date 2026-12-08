'use client';

import { Plus, Send } from 'lucide-react';
import { useState } from 'react';
import { Select } from '../ui/select';

const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const MAX = 5;

/** Announces a shipment: one product to start with, more on request (the action reads up to five). */
export function AnnounceForm({ organizationId, products, action }: { organizationId: string; products: readonly { id: string; label: string }[]; action: (data: FormData) => Promise<void> }) {
  const [rows, setRows] = useState(1);
  return (
    <form action={action} className="max-h-[70vh] space-y-3 overflow-y-auto px-1 pb-1">
      <input type="hidden" name="organizationId" value={organizationId} />
      <label className="block"><span className={lab}>Your reference (PO number or tracking)</span><input name="reference" required maxLength={80} placeholder="e.g. PO-12345" className={input} /></label>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
          <div>
            <span className={lab}>{i === 0 ? 'Product' : `Product ${i + 1}`}</span>
            <Select name={`sku${i}`} aria-label={`Product ${i + 1}`} defaultValue="" required={i === 0} className={input}>
              <option value="">Choose...</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </Select>
          </div>
          <label><span className={lab}>Units</span><input name={`units${i}`} inputMode="numeric" pattern="[0-9]*" maxLength={7} required={i === 0} className={input} /></label>
        </div>
      ))}
      {rows < Math.min(MAX, products.length) && <button type="button" onClick={() => setRows(rows + 1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 hover:underline"><Plus aria-hidden="true" className="h-4 w-4" />Add another product</button>}
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5"><Send aria-hidden="true" className="h-4 w-4" />Announce Shipment</button>
    </form>
  );
}
