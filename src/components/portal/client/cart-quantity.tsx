'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCartAction, type CartAction } from './use-cart-action';

/** Quantity of one cart line: step or type, then Update (shown once the number differs). Remove sends zero. The database re-prices every change. */
export function CartQuantity({ organizationId, variantId, quantity, name, action }: { organizationId: string; variantId: string; quantity: number; name: string; action: CartAction }) {
  const [value, setValue] = useState(String(quantity));
  const { submit, toast } = useCartAction(action);
  useEffect(() => setValue(String(quantity)), [quantity]);
  const step = (d: number) => setValue(String(Math.min(10000, Math.max(1, (Number(value) || 0) + d))));
  const hidden = (
    <>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="variantId" value={variantId} />
    </>
  );
  return (
    <div className="flex items-center gap-2">
      <form action={submit} className="flex items-center gap-2">
        {hidden}
        <div className="flex h-10 items-center rounded-full border border-slate-200 bg-white">
          <button type="button" onClick={() => step(-1)} aria-label={`Less of ${name}`} className="flex h-full w-9 items-center justify-center text-slate-500 hover:text-cyan-700"><Minus aria-hidden="true" className="h-3.5 w-3.5" /></button>
          <input name="quantity" type="number" min={0} max={10000} value={value} onChange={(e) => setValue(e.target.value)} aria-label={`Quantity for ${name}`}
            className="w-12 bg-transparent text-center text-sm font-semibold text-slate-900 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
          <button type="button" onClick={() => step(1)} aria-label={`More of ${name}`} className="flex h-full w-9 items-center justify-center text-slate-500 hover:text-cyan-700"><Plus aria-hidden="true" className="h-3.5 w-3.5" /></button>
        </div>
        {value !== String(quantity) && <button type="submit" className="h-10 rounded-full bg-cyan-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-cyan-700">Update</button>}
      </form>
      <form action={submit}>
        {hidden}
        <input type="hidden" name="quantity" value="0" />
        <button type="submit" aria-label={`Remove ${name}`} title="Remove" className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"><Trash2 aria-hidden="true" className="h-4 w-4" /></button>
      </form>
      {toast}
    </div>
  );
}
