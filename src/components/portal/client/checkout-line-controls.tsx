'use client';

import { Loader2, Minus, Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { useCartAction, type CartAction } from './use-cart-action';

function Submit({ label, disabled, className, children }: { label: string; disabled?: boolean; className: string; children: ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} aria-label={label} title={label} className={`flex items-center justify-center transition-colors disabled:opacity-40 ${className}`}>
      {pending ? <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" /> : children}
    </button>
  );
}

/** − quantity + and remove for one line of the checkout summary. Each press saves at once, without leaving the page. */
export function CheckoutLineControls({ organizationId, variantId, quantity, name, action }: { organizationId: string; variantId: string; quantity: number; name: string; action: CartAction }) {
  const { submit, toast } = useCartAction(action);
  const form = (next: number, button: ReactNode) => (
    <form action={submit}>
      <input type="hidden" name="organizationId" value={organizationId} />
      <input type="hidden" name="variantId" value={variantId} />
      <input type="hidden" name="quantity" value={next} />
      {button}
    </form>
  );
  const step = 'h-full w-8 text-slate-600 hover:text-cyan-700';
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex h-9 items-center rounded-full border border-slate-200 bg-white">
        {form(Math.max(1, quantity - 1), <Submit label={`Less of ${name}`} disabled={quantity <= 1} className={step}><Minus aria-hidden="true" className="h-3.5 w-3.5" /></Submit>)}
        <span className="min-w-8 text-center text-sm font-bold tabular-nums text-slate-900">{quantity}</span>
        {form(Math.min(10000, quantity + 1), <Submit label={`More of ${name}`} disabled={quantity >= 10000} className={step}><Plus aria-hidden="true" className="h-3.5 w-3.5" /></Submit>)}
      </div>
      {form(0, <Submit label={`Remove ${name}`} className="h-9 w-9 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 aria-hidden="true" className="h-4 w-4" /></Submit>)}
      {toast}
    </div>
  );
}
