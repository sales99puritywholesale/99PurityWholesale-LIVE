'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/portal/auth';
import { cartPutItem, catalogList, orderGet } from '@/lib/portal/commerce/server';
import { back } from '@/components/portal/commerce-ui';

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * Quick order: puts a past order's items in the cart (at today's prices; quantities replace what the cart had for those items) and opens the cart for review.
 * Nothing is ordered here. The database checks membership on every call.
 */
export async function reorderAction(formData: FormData): Promise<void> {
  await requireUser('/client');
  const org = String(formData.get('organizationId') ?? '');
  const id = String(formData.get('orderId') ?? '');
  if (!UUID.test(org) || !UUID.test(id)) redirect('/client');
  const [order, catalog] = await Promise.all([orderGet(org, id), catalogList(org)]);
  if (!order.ok || !catalog.ok) redirect(back('/client/cart', { org }, { ok: false, code: 'unavailable' }));
  const bySku = new Map(catalog.data.items.filter((p) => p.available).flatMap((p) => p.variants.map((v) => [v.sku, v.variant_id] as const)));
  let skipped = 0;
  for (const item of order.data.items) {
    const variant = bySku.get(item.sku);
    if (!variant || !(await cartPutItem(org, variant, item.quantity)).ok) skipped += 1;
  }
  revalidatePath('/client', 'layout'); // the cart count in the header
  redirect(back('/client/cart', { org }, skipped ? { ok: false, code: 'not_available' } : { ok: true }));
}
