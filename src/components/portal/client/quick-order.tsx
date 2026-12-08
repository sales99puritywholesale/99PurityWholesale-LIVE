'use client';

import { Zap } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../ui/dialog';

export type PastOrder = { id: string; number: string; date: string; total: string };

function Add() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="rounded-full bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-700 disabled:opacity-60">{pending ? 'Adding…' : 'Add to cart'}</button>;
}

/** Reorder in two clicks: pick a past order, its items go to the cart for review. */
export function QuickOrder({ organizationId, orders, action }: { organizationId: string; orders: readonly PastOrder[]; action: (data: FormData) => Promise<void> }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md">
          <Zap aria-hidden="true" className="h-4 w-4 text-cyan-500" /> Quick Order
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="text-lg font-semibold">Quick order</DialogTitle>
        <DialogDescription className="mt-1 text-sm text-portal-muted">Add a past order to your cart again at today&apos;s prices. You can change it before checking out.</DialogDescription>
        {orders.length === 0 ? <p className="mt-4 text-sm text-portal-muted">You have no past orders yet. Browse the products to place your first one.</p> : (
          <ul className="mt-3 divide-y divide-portal-border">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span><span className="block font-semibold">{o.number}</span><span className="text-xs text-portal-muted">{o.date} · {o.total}</span></span>
                <form action={action}><input type="hidden" name="organizationId" value={organizationId} /><input type="hidden" name="orderId" value={o.id} /><Add /></form>
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}
