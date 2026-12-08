'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { PackageCheck } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { receiveAction } from '@/app/(portal)/hq-x7k4/inventory-actions';
import { DateField } from './date-range';
import { Select } from '@/components/portal/ui/select';

type Line = { id: string; external_sku: string; internal_sku: string; expected_units: number };
type Location = { id: string; code: string; kind: string };
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const panel = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

/** Receiving: what actually arrived, line by line, with a running comparison against what was announced. */
export function ReceiveForm({ receiptId, lines, locations }: { receiptId: string; lines: readonly Line[]; locations: readonly Location[] }) {
  const reduce = useReducedMotion();
  const [units, setUnits] = useState<string[]>(() => lines.map((l) => String(l.expected_units)));
  const [where, setWhere] = useState<string[]>(() => lines.map(() => (locations.length === 1 ? locations[0]!.id : '')));
  const expected = lines.reduce((n, l) => n + l.expected_units, 0);
  const arrived = units.reduce((n, u) => n + (Number(u) || 0), 0);
  const differs = lines.some((l, i) => (Number(units[i]) || 0) !== l.expected_units);
  const set = (list: string[], i: number, v: string) => list.map((x, n) => (n === i ? v : x));

  return (
    <form action={receiveAction} className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      <input type="hidden" name="receiptId" value={receiptId} />
      <div className="space-y-4">
        {lines.map((l, i) => {
          const got = Number(units[i]) || 0;
          const diff = got - l.expected_units;
          return (
            <motion.fieldset key={l.id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={panel}>
              <legend className="sr-only">{l.external_sku}</legend>
              <input type="hidden" name="lineId" value={l.id} />
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-slate-900">{l.external_sku} <span className="font-normal text-slate-500">{l.internal_sku} · {l.expected_units.toLocaleString('en-US')} expected</span></p>
                <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', diff === 0 ? 'bg-emerald-100 text-emerald-700' : diff < 0 ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700')}>{diff === 0 ? 'Matches' : diff < 0 ? `${-diff} short` : `${diff} extra`}</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <label><span className={lab}>Units received</span><input name="units" type="number" min={0} step={1} required value={units[i]} onChange={(e) => setUnits(set(units, i, e.target.value))} className={input} /></label>
                <label><span className={lab}>Lot number</span><input name="lot" maxLength={40} required={got > 0} pattern="[A-Za-z0-9][A-Za-z0-9._\/\-]{0,39}" title="Letters, numbers, dot, dash, underscore or slash" className={input} /></label>
                <div><span className={lab}>Expiry date (optional)</span><DateField name="expires" label={`Expiry date for ${l.external_sku}`} clearable /></div>
                <label><span className={lab}>Location</span>
                  <Select name="location" required={got > 0} value={where[i]} onChange={(e) => setWhere(set(where, i, e.target.value))} className={input}>
                    <option value="">Choose...</option>
                    {locations.map((x) => <option key={x.id} value={x.id}>{x.code} ({x.kind})</option>)}
                  </Select>
                </label>
              </div>
              {lines.length > 1 && i === 0 && where[0] && <button type="button" onClick={() => setWhere(lines.map(() => where[0]!))} className="mt-2 text-xs font-semibold text-cyan-700 hover:underline">Use this location for every line</button>}
            </motion.fieldset>
          );
        })}
      </div>
      <div>
        <div className={cn(panel, 'lg:sticky lg:top-4')}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Receipt summary</h2>
          <p className="mt-2 font-portal-heading text-[32px] font-extrabold tabular-nums text-slate-900">{arrived.toLocaleString('en-US')}<span className="text-base font-semibold text-slate-400"> / {expected.toLocaleString('en-US')} units</span></p>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={cn('h-full rounded-full transition-all duration-500', differs ? 'bg-amber-400' : 'bg-emerald-500')} style={{ width: `${Math.min(100, expected ? (arrived / expected) * 100 : 0)}%` }} /></div>
          {differs && <label className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800"><input type="checkbox" required className="mt-0.5" />The count differs from what was announced. I have checked it.</label>}
          <p className="mt-3 text-xs text-slate-500">Received units become stock immediately and can be allocated to orders. The customer is emailed.</p>
          <button type="submit" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5"><PackageCheck aria-hidden="true" className="h-4 w-4" />Confirm receipt</button>
        </div>
      </div>
    </form>
  );
}
