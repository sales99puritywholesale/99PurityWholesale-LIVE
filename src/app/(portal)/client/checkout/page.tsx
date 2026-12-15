import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, FlaskConical, Lock, MapPin, ShoppingCart, Truck, Wallet } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { cartGet, catalogList, getMyOrganizations, shippingChargeCents } from '@/lib/portal/commerce/server';
import { formatUsd, priceCart } from '@/lib/portal/commerce/pricing';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Area, CARD, INPUT, Card, Empty, Field, Header, PRIMARY, QUIET, Text } from '@/components/portal/client/kit';
import { Reveal } from '@/components/portal/admin/motion';
import { checkoutAction } from './actions';
import { ZelleOption } from '@/components/portal/client/zelle-option';
import { ProductThumb } from '@/components/portal/client/product-thumb';
import { CheckoutLineControls } from '@/components/portal/client/checkout-line-controls';
import { sizeImage } from '@/lib/portal/product-image';
import { putCartItemAction } from '../shop/actions';
import { packLabel } from '@/lib/portal/pack-label';
import { PhoneField } from '@/components/portal/phone-field';
import { Select } from '@/components/portal/ui/select';
import { isDemoMode } from '@/lib/portal/demo/config';
import { myPhone } from '@/lib/portal/profile-phone';
import { US_STATES } from '@/lib/portal/us-states';

export const metadata: Metadata = { title: 'Checkout' };

const STEPS = ['Cart', 'Checkout', 'Payment'] as const;
const AFTER = [
  ['Place your order', 'You get an order number right away.'],
  ['Pay by Zelle', 'The payment details arrive on the order page and by email.'],
  ['We confirm it', 'You get a confirmation email and we prepare your order.'],
] as const;

/** Where the buyer is: the cart is done, checkout is open, payment comes after the order is placed. */
function Progress() {
  return (
    <ol aria-label="Checkout progress" className={`${CARD} flex items-center gap-2 !py-4 sm:gap-4`}>
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === 1 ? 'step' : undefined} className="flex flex-1 items-center gap-2 last:flex-none sm:gap-4">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i === 0 ? 'bg-emerald-500 text-white' : i === 1 ? 'bg-gradient-to-br from-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/30' : 'bg-slate-100 text-slate-500'}`}>{i === 0 ? <Check aria-hidden="true" className="h-4 w-4" /> : i + 1}</span>
          <span className={`text-sm font-semibold ${i === 2 ? 'text-slate-400' : 'text-slate-900'}`}>{label}</span>
          {i < STEPS.length - 1 && <span aria-hidden="true" className={`h-0.5 flex-1 rounded-full ${i === 0 ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
        </li>
      ))}
    </ol>
  );
}

export default async function Page({ searchParams }: { searchParams: Sp }) {
  const user = await requireUser('/client/checkout');
  const phone = isDemoMode() ? null : await myPhone(user.id);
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
  const [res, catalog, shipping] = await Promise.all([cartGet(org.id), catalogList(org.id), shippingChargeCents()]);
  const lines = res.ok ? res.data.lines : [];
  const slugs = new Map(catalog.ok ? catalog.data.items.flatMap((p) => p.variants.map((v) => [v.sku, p.slug] as const)) : []);
  const totals = priceCart(lines.map((l) => ({ variantId: l.variant_id, quantity: l.quantity, unitCents: l.purchasable ? l.unit_cents : null })));
  return (
    <div className="space-y-5">
      <Header title="Checkout" description={`Organization: ${org.name}. You pay by Zelle after placing the order.`}
        actions={<Link href={`/client/cart?org=${org.id}`} className={QUIET}><ShoppingCart aria-hidden="true" className="h-4 w-4" />Back to cart</Link>} />
      <Flash sp={searchParams} />
      {!totals.ok ? (
        <Card>
          <Empty icon={ShoppingCart}>Nothing to check out. Your cart is empty or has lines that need attention.</Empty>
          <div className="mt-4 flex justify-center"><Link href={`/client/shop?org=${org.id}`} className={PRIMARY}>Browse products</Link></div>
        </Card>
      ) : (
        <>
          <Progress />
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_26rem]">
            <form id="checkout" action={checkoutAction} className="min-w-0 space-y-5">
              <input type="hidden" name="organizationId" value={org.id} />
              <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
              <Card title="Shipping address" icon={MapPin}>
                <div className="grid gap-4 sm:grid-cols-6">
                  <div className="sm:col-span-3"><Field label="Recipient or facility name *"><Text name="name" required maxLength={120} autoComplete="name" /></Field></div>
                  <div className="sm:col-span-3"><Field label="Mobile number *"><PhoneField {...(phone ? { defaultValue: phone } : {})} /></Field></div>
                  <div className="sm:col-span-6"><Field label="Address line 1 *"><Text name="line1" required maxLength={160} autoComplete="address-line1" placeholder="Street address" /></Field></div>
                  <div className="sm:col-span-6"><Field label="Address line 2 (optional)"><Text name="line2" maxLength={160} autoComplete="address-line2" placeholder="Suite, unit, floor" /></Field></div>
                  <div className="sm:col-span-3"><Field label="City *"><Text name="city" required maxLength={80} autoComplete="address-level2" /></Field></div>
                  <div className="sm:col-span-3"><Field label="State *">
                    <Select name="region" required className={INPUT}><option value="">Select a state</option>{US_STATES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}</Select>
                  </Field></div>
                  <div className="sm:col-span-3"><Field label="ZIP code *"><Text name="postal" required inputMode="numeric" pattern="\d{5}(-\d{4})?" title="5 digits, or ZIP+4" maxLength={10} autoComplete="postal-code" /></Field></div>
                  <div className="sm:col-span-3"><Field label="Country"><Text value="United States" readOnly tabIndex={-1} /></Field><input type="hidden" name="country" value="US" /></div>
                  <div className="sm:col-span-6"><Field label="Order notes (optional)"><Area name="notes" maxLength={500} rows={3} placeholder="Anything we should know about this order" /></Field></div>
                </div>
              </Card>
              <Card title="Payment method" icon={Wallet} delay={0.1}>
                <ZelleOption />
                <p className="mb-3 mt-5 text-xs font-bold uppercase tracking-wider text-slate-500">What happens next</p>
                <ol className="grid gap-3 sm:grid-cols-3">
                  {AFTER.map(([title, text], i) => (
                    <li key={title} className="rounded-xl bg-slate-50 p-3.5">
                      <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-100 text-xs font-bold text-cyan-800">{i + 1}</span>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{text}</p>
                    </li>
                  ))}
                </ol>
              </Card>
            </form>

            <div className="min-w-0 lg:sticky lg:top-24">
              <Reveal delay={0.12} className={CARD}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-portal-heading text-lg font-bold text-slate-900">Order summary</h2>
                  <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">{totals.lines.length} product{totals.lines.length === 1 ? '' : 's'}</span>
                </div>
                <ul className="mt-3 divide-y divide-slate-100">
                  {totals.lines.map((l) => {
                    const line = lines.find((x) => x.variant_id === l.variantId);
                    const slug = line ? slugs.get(line.sku) : undefined;
                    const name = `${line?.product_name ?? ''} ${line?.spec ?? ''}`.trim();
                    return (
                      <li key={l.variantId} className="flex gap-3.5 py-4">
                        <ProductThumb name={line?.product_name ?? ''} image={slug ? sizeImage(slug, line?.spec ?? '') : undefined} className="h-20 w-20" />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-900">{line?.product_name}</p>
                          <p className="text-xs text-slate-500">{packLabel(line?.spec ?? '')}</p>
                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                            <CheckoutLineControls organizationId={org.id} variantId={l.variantId} quantity={l.quantity} name={name} action={putCartItemAction} />
                            <p className="font-portal-heading text-base font-extrabold tabular-nums text-slate-900">{formatUsd(l.lineCents)}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <dl className="space-y-1.5 px-1 pb-3 text-sm text-slate-600">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold tabular-nums text-slate-900">{formatUsd(totals.subtotalCents)}</dd></div>
                  <div className="flex justify-between"><dt>Shipping</dt><dd className="font-semibold tabular-nums text-slate-900">{shipping > 0 ? formatUsd(shipping) : 'Free'}</dd></div>
                </dl>
                <div className="rounded-xl bg-gradient-to-r from-slate-50 to-sky-50 px-4 py-4">
                  <p className="flex items-baseline justify-between"><span className="font-semibold text-slate-900">Total</span><span className="font-portal-heading text-3xl font-extrabold tabular-nums text-slate-900">{formatUsd(totals.subtotalCents + shipping)}</span></p>
                </div>
                <button type="submit" form="checkout" className={`${PRIMARY} mt-4 h-12 w-full text-base`}><Lock aria-hidden="true" className="h-4 w-4" />Place order<ArrowRight aria-hidden="true" className="h-4 w-4" /></button>
                <p className="mt-3 text-center text-xs text-slate-500">The final amount is recalculated by the server when the order is placed.</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-600">
                  <li className="flex items-center gap-1.5"><Truck aria-hidden="true" className="h-4 w-4 text-cyan-600" />Ships from Florida, USA</li>
                  <li className="flex items-center gap-1.5"><FlaskConical aria-hidden="true" className="h-4 w-4 text-cyan-600" />Research use only</li>
                </ul>
              </Reveal>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
