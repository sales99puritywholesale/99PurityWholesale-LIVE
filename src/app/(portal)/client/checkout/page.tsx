import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardList, MapPin, ShoppingCart } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { cartGet, getMyOrganizations } from '@/lib/portal/commerce/server';
import { formatUsd, priceCart } from '@/lib/portal/commerce/pricing';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Area, Card, Empty, Field, Header, PRIMARY, QUIET, Text } from '@/components/portal/client/kit';
import { checkoutAction } from './actions';

export const metadata: Metadata = { title: 'Checkout' };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/checkout');
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title="Checkout" />
        <NoOrganization />
      </>
    );
  }
  // one key per rendered form: submitting the same form twice (double click, refresh, retry) returns the SAME order instead of creating a second one
  const idempotencyKey = crypto.randomUUID();
  const res = await cartGet(org.id);
  const lines = res.ok ? res.data.lines : [];
  const totals = priceCart(lines.map((l) => ({ variantId: l.variant_id, quantity: l.quantity, unitCents: l.purchasable ? l.unit_cents : null })));
  return (
    <div className="space-y-5">
      <Header title="Checkout" description={`Organization: ${org.name}. Payment is handled after the order is placed.`}
        actions={<Link href={`/client/cart?org=${org.id}`} className={QUIET}><ShoppingCart aria-hidden="true" className="h-4 w-4" />Back to cart</Link>} />
      <Flash sp={searchParams} />
      {!totals.ok ? (
        <Card><Empty icon={ShoppingCart}>Nothing to check out. Your cart is empty or has lines that need attention.</Empty></Card>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <Card title="Shipping address" icon={MapPin}>
            <form action={checkoutAction} className="grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="organizationId" value={org.id} />
              <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
              <Field label="Recipient or facility name" wide><Text name="name" required maxLength={120} /></Field>
              <Field label="Address line 1" wide><Text name="line1" required maxLength={160} /></Field>
              <Field label="Address line 2 (optional)" wide><Text name="line2" maxLength={160} /></Field>
              <Field label="City"><Text name="city" required maxLength={80} /></Field>
              <Field label="State or region"><Text name="region" required maxLength={80} /></Field>
              <Field label="Postal code"><Text name="postal" required maxLength={20} /></Field>
              <Field label="Country (2 letters)"><Text name="country" required minLength={2} maxLength={2} defaultValue="US" /></Field>
              <Field label="Order notes (optional)" wide><Area name="notes" maxLength={500} rows={3} /></Field>
              <div className="sm:col-span-2"><button type="submit" className={`${PRIMARY} w-full sm:w-auto sm:px-10`}>Place order</button></div>
            </form>
          </Card>
          <Card title="Order summary" icon={ClipboardList} delay={0.1}>
            <ul className="divide-y divide-slate-100 text-sm">
              {totals.lines.map((l) => {
                const line = lines.find((x) => x.variant_id === l.variantId);
                return (
                  <li key={l.variantId} className="flex justify-between gap-3 py-2.5">
                    <span className="text-slate-700">{line?.product_name} {line?.spec} <span className="text-slate-400">x {l.quantity}</span></span>
                    <span className="font-semibold tabular-nums text-slate-900">{formatUsd(l.lineCents)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 flex items-baseline justify-between rounded-xl bg-gradient-to-r from-slate-50 to-sky-50 px-4 py-3.5">
              <span className="font-semibold text-slate-900">Total</span>
              <span className="font-portal-heading text-2xl font-extrabold tabular-nums text-slate-900">{formatUsd(totals.subtotalCents)}</span>
            </p>
            <p className="mt-2 text-xs text-slate-500">The final amount is recalculated by the server when the order is placed.</p>
          </Card>
        </div>
      )}
    </div>
  );
}
