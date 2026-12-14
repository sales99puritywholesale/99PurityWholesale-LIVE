'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/portal/auth';
import { cartSetItemSchema } from '@/lib/portal/commerce/schemas';
import { cartEmpty, cartPutItem } from '@/lib/portal/commerce/server';
import { back } from '@/components/portal/commerce-ui';
import type { CartResult } from '@/components/portal/client/use-cart-action';

/** Customer cart actions. The client sends ONLY an organization id, a variant id and a quantity; the database prices everything and re-checks membership. */
export async function putCartItemAction(formData: FormData): Promise<CartResult> {
  await requireUser('/client/shop');
  const parsed = cartSetItemSchema.safeParse({ organizationId: formData.get('organizationId'), variantId: formData.get('variantId'), quantity: Number(formData.get('quantity')) });
  if (!parsed.success) return { ok: false, code: 'not_available' };
  const r = await cartPutItem(parsed.data.organizationId, parsed.data.variantId, parsed.data.quantity);
  // re-renders the page and the cart count where they are: no navigation, so nothing reloads or scrolls away
  revalidatePath('/client', 'layout');
  return r.ok ? { ok: true } : { ok: false, code: r.code };
}

export async function emptyCartAction(formData: FormData): Promise<void> {
  await requireUser('/client/cart');
  const org = String(formData.get('organizationId') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(org)) redirect('/client/cart');
  const r = await cartEmpty(org);
  revalidatePath('/client', 'layout'); // the cart count in the header
  redirect(back('/client/cart', { org }, r.ok ? { ok: true } : r));
}
