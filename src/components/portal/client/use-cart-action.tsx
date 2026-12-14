'use client';

import { useState } from 'react';
import { messageFor } from '@/lib/portal/commerce/messages';
import { FlashToast } from '../flash-toast';

export type CartResult = { ok: true } | { ok: false; code: string };
export type CartAction = (data: FormData) => Promise<CartResult>;

/** Runs a cart action from a form without leaving the page: give `submit` to the form and render `toast` anywhere. */
export function useCartAction(action: CartAction) {
  const [result, setResult] = useState<{ r: CartResult; stamp: number } | null>(null);
  const submit = async (data: FormData) => {
    const r = await action(data);
    setResult((prev) => ({ r, stamp: (prev?.stamp ?? 0) + 1 }));
  };
  const toast = result
    ? <FlashToast key={result.stamp} stamp={result.stamp} kind={result.r.ok ? 'ok' : 'error'} message={result.r.ok ? 'Saved' : messageFor(result.r.code)} />
    : null;
  return { submit, toast };
}
