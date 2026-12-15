import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Building2, Coins, FileText, FlaskConical, Package, ShoppingCart, Truck, Wallet, type LucideIcon } from 'lucide-react';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations, ordersList } from '@/lib/portal/commerce/server';
import { customerDashboard } from '@/lib/portal/commerce/dashboard';
import { billingSummary } from '@/lib/portal/billing/server';
import { commissionsGet } from '@/lib/portal/aftersales/server';
import { onboardingGet } from '@/lib/portal/onboarding/server';
import { STEP_COUNT, approvedCount, nextCustomerStep, type StepStatus } from '@/lib/portal/onboarding/steps';
import { stockList } from '@/lib/portal/inventory/server';
import { AgingDonut, TickGauge } from '@/components/portal/admin/charts';
import { GrowBar } from '@/components/portal/admin/grow-bar';
import { WhenVisible } from '@/components/portal/client/when-visible';
import { formatCents } from '@/lib/portal/billing/invoices';
import { productImage as image } from '@/lib/portal/product-image';
import { CountUp, Reveal } from '@/components/portal/admin/motion';
import { SpendChart } from '@/components/portal/client/spend-chart';
import { QuickOrder } from '@/components/portal/client/quick-order';
import { reorderAction } from './dashboard-actions';
import { packLabel } from '@/lib/portal/pack-label';

export const metadata: Metadata = { title: 'Dashboard' };

const CARD = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const LIFT = 'transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]';
const H2 = 'font-portal-heading text-lg font-bold text-slate-900';
const TONES = { blue: ['from-sky-50', 'bg-sky-100 text-sky-600'], violet: ['from-violet-50', 'bg-violet-100 text-violet-600'], orange: ['from-orange-50', 'bg-orange-100 text-orange-500'], green: ['from-emerald-50', 'bg-emerald-100 text-emerald-600'] } as const;
const LINK = 'flex items-center gap-1 text-sm font-semibold text-cyan-700 hover:underline';
const STATUS: Record<string, string> = { placed: 'bg-amber-50 text-amber-700', confirmed: 'bg-sky-50 text-sky-700', processing: 'bg-cyan-50 text-cyan-700', shipped: 'bg-indigo-50 text-indigo-700', delivered: 'bg-emerald-50 text-emerald-700', cancelled: 'bg-slate-100 text-slate-500' };
const date = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function Change({ now, before, label }: { now: number; before: number; label: string }) {
  if (before <= 0) return null;
  const pct = ((now - before) / before) * 100;
  return <span title={label} className={`rounded-full px-2 py-0.5 text-xs font-semibold ${pct >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{pct >= 0 ? '↑' : '↓'} {Math.abs(pct).toFixed(1)}%</span>;
}

function Stat({ tone, icon: Icon, value, kind, label, href, children, delay }: { tone: keyof typeof TONES; icon: LucideIcon; value: number | null; kind: 'money' | 'int'; label: string; href: string; children?: React.ReactNode; delay: number }) {
  return (
    <Reveal delay={delay}>
      <Link href={href} prefetch={false} className={`block h-full rounded-2xl border border-white bg-gradient-to-br ${TONES[tone][0]} to-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]`}>
        <span className="flex items-center gap-3">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${TONES[tone][1]}`}><Icon aria-hidden="true" className="h-5 w-5" /></span>
          <span className="text-sm font-medium text-slate-700">{label}</span>
        </span>
        <span className="mt-4 block truncate font-portal-heading text-[32px] font-extrabold leading-none tracking-tight text-slate-900">{value === null ? '—' : <CountUp value={value} kind={kind} />}</span>
        <span className="mt-3 block min-h-5 text-sm text-slate-500">{children}</span>
      </Link>
    </Reveal>
  );
}

/** Customer dashboard. Every figure is the organization's own data; what the database cannot answer shows as "—", never as a made-up number. */
export default async function Page({ searchParams }: { searchParams: { days?: string; org?: string } }) {
  await requireUser('/client');
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === searchParams.org) ?? orgs[0];
  if (!org) return <p className={CARD}>Your account is not linked to an organization yet.</p>;
  const days = searchParams.days === '7' ? 7 : searchParams.days === '90' ? 90 : 30;
  const [dash, bill, com, orders, setup, stock] = await Promise.all([customerDashboard(org.id, days), billingSummary(org.id), commissionsGet(org.id), ordersList(org.id), onboardingGet(org.id), stockList(org.id)]);
  const statuses = setup.ok ? (Object.fromEntries(setup.data.state.steps.map((s) => [s.step_no, s.status as StepStatus])) as Record<number, StepStatus>) : null;
  const done = statuses ? approvedCount(statuses) : 0;
  const next = statuses ? nextCustomerStep(statuses) : null;
  const complete = done >= STEP_COUNT;
  const items = stock.ok ? stock.data.items : [];
  const available = items.reduce((n, i) => n + Math.max(i.available, 0), 0);
  const reserved = items.reduce((n, i) => n + Math.max(i.reserved, 0), 0);
  const past = orders.ok ? orders.data.orders : [];
  const recent = dash?.recent ?? past.slice(0, 5).map((o) => ({ ...o, items: null }));
  const earned = com.ok && com.data.enrolled ? com.data.pending_cents + com.data.available_cents + com.data.paid_out_cents : null;
  const q = `org=${org.id}`;
  const money = bill.ok ? bill.data : null;
  return (
    <div className="space-y-5">
      <Reveal className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Welcome back, {org.name}</h1>
          <p className="text-slate-500">Here&apos;s what&apos;s happening with your wholesale account.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <QuickOrder organizationId={org.id} action={reorderAction} orders={past.filter((o) => o.status !== 'cancelled').slice(0, 5).map((o) => ({ id: o.order_id, number: o.order_number, date: date(o.created_at), total: formatCents(o.total_cents) }))} />
          <Link href={`/client/shop?${q}`} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl"><Package aria-hidden="true" className="h-4 w-4" /> Browse Products</Link>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat tone="blue" delay={0.05} icon={Package} kind="money" value={dash?.month_cents ?? null} label="Purchases this month" href={`/client/orders?${q}`}>{dash && <Change now={dash.month_cents} before={dash.last_month_cents} label="Compared with the same days of last month" />}</Stat>
        <Stat tone="violet" delay={0.1} icon={ShoppingCart} kind="int" value={dash?.order_count ?? null} label="Total orders" href={`/client/orders?${q}`} />
        <Stat tone="orange" delay={0.15} icon={FileText} kind="int" value={money?.unpaid_count ?? null} label="Open invoices" href={`/client/purchases?${q}`} />
        {earned !== null
          ? <Stat tone="green" delay={0.2} icon={Coins} kind="money" value={earned} label="Commission earned" href={`/client/commissions?${q}`} />
          : <Stat tone="green" delay={0.2} icon={Truck} kind="int" value={orders.ok ? past.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length : null} label="Orders in progress" href={`/client/orders?${q}`} />}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <Reveal delay={0.1} className={`${CARD} ${LIFT}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className={H2}>Order Value</h2>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[26px] font-bold text-slate-900">
                {dash ? <CountUp value={dash.period_cents} kind="money" /> : '—'}
                {dash && dash.previous_cents > 0 && <><Change now={dash.period_cents} before={dash.previous_cents} label="Compared with the period before" /><span className="text-xs font-normal text-slate-500">vs previous period</span></>}
              </p>
            </div>
            <nav aria-label="Period" className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {[7, 30, 90].map((d) => <Link key={d} href={`/client?${q}&days=${d}`} scroll={false} aria-current={d === days ? 'true' : undefined} className={`rounded-lg px-3 py-1.5 transition-all ${d === days ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>{d} days</Link>)}
            </nav>
          </div>
          <div className="mt-3">{dash ? <SpendChart key={days} points={dash.series} /> : <p className="py-16 text-center text-sm text-slate-500">The chart is not available right now.</p>}</div>
        </Reveal>

        <Reveal delay={0.05}>
          <section className={`${CARD} ${LIFT} flex h-full flex-col`}>
            <div className="flex items-center justify-between"><h2 className={H2}>Fulfillment Setup</h2><Link href={`/client/fulfillment/setup?${q}`} className={LINK}>{complete ? 'View setup' : 'Continue setup'} <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></div>
            {!statuses ? <p className="py-16 text-center text-sm text-slate-500">Not available right now.</p> : (
              <>
                <WhenVisible className="mt-4 min-h-[150px]"><TickGauge percent={Math.round((done / STEP_COUNT) * 100)} label={`Setup ${done} of ${STEP_COUNT} steps approved`} /></WhenVisible>
                <div className="mt-3 flex items-center gap-3"><GrowBar percent={(done / STEP_COUNT) * 100} label="Setup progress" /><span className="text-sm font-semibold text-slate-900">{done} of {STEP_COUNT}</span></div>
                <p className="mt-2 text-sm text-slate-500">{complete ? 'All steps are approved. Your account is set up for fulfillment.' : next ? `Your next step: ${next.title}` : 'Waiting for our team to review what you sent.'}</p>
              </>
            )}
          </section>
        </Reveal>

        <Reveal delay={0.15} className={`${CARD} ${LIFT}`}>
          <div className="flex items-center justify-between"><h2 className={H2}>Recent Orders</h2><Link href={`/client/orders?${q}`} className={LINK}>View all orders <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></div>
          {recent.length === 0 ? <p className="py-12 text-center text-sm text-slate-500">No orders yet.</p> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[30rem] text-sm">
                <thead><tr className="bg-slate-50 text-left text-xs text-slate-500">{['Order #', 'Date', 'Items', 'Total', 'Status'].map((h) => <th key={h} className="px-3 py-2 font-medium first:rounded-l-lg last:rounded-r-lg">{h}</th>)}</tr></thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.order_id} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-slate-50/70">
                      <td className="px-3 py-3"><Link href={`/client/orders/${o.order_id}?${q}`} className="font-semibold text-cyan-700 hover:underline">{o.order_number}</Link></td>
                      <td className="px-3 py-3 text-slate-600">{date(o.created_at)}</td>
                      <td className="px-3 py-3 text-slate-600">{o.items === null ? '—' : `${o.items} item${o.items === 1 ? '' : 's'}`}</td>
                      <td className="px-3 py-3 font-semibold text-slate-900">{formatCents(o.total_cents)}</td>
                      <td className="px-3 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS[o.status] ?? 'bg-slate-100 text-slate-600'}`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.15} className={`${CARD} ${LIFT}`}>
          <div className="flex items-center justify-between"><h2 className={H2}>Top Products</h2><Link href={`/client/shop?${q}`} className={LINK}>Shop all <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></div>
          {!dash || dash.top_products.length === 0 ? <p className="py-16 text-center text-sm text-slate-500">{dash ? `No products ordered in the last ${days} days.` : 'Not available right now.'}</p> : (
            <ul className="mt-2 divide-y divide-slate-100">
              {dash.top_products.map((p) => (
                <li key={`${p.slug}${p.spec}`} className="flex items-center gap-3 py-3 text-sm">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {image(p.slug) ? <img src={`/product-images/${encodeURI(image(p.slug)!)}`} alt="" loading="lazy" className="h-full w-full object-contain" /> : <FlaskConical aria-hidden="true" className="h-5 w-5 text-slate-300" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-900">{p.name} {packLabel(p.spec)}</span>
                  <span className="text-slate-500">{p.units} units</span>
                  <span className="w-24 text-right font-semibold text-slate-900">{formatCents(p.cents)}</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Reveal delay={0.05} className={`${CARD} ${LIFT}`}>
          <h2 className={H2}>Your Organization</h2>
          <Link href={`/client/account?${q}`} className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-cyan-300">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-600"><Building2 aria-hidden="true" className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-slate-900">{org.name}</span><span className="text-xs text-slate-500">Code: {org.code} · {org.role === 'owner' ? 'Owner' : 'Member'}</span></span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 text-slate-400" />
          </Link>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            <div><dt className="text-xs text-slate-500">Balance due</dt><dd className="mt-0.5 font-semibold text-slate-900">{money ? formatCents(money.unpaid_cents) : '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">Overdue invoices</dt><dd className={`mt-0.5 font-semibold ${money && money.overdue_count > 0 ? 'text-rose-600' : 'text-slate-900'}`}>{money ? money.overdue_count : '—'}</dd></div>
            <div><dt className="text-xs text-slate-500">Total paid</dt><dd className="mt-0.5 font-semibold text-slate-900">{money ? formatCents(money.paid_cents) : '—'}</dd></div>
          </dl>
          <Link href={`/client/purchases?${q}`} className="mt-4 flex items-center justify-center gap-2 rounded-full border border-slate-200 py-2.5 text-sm font-semibold text-slate-900 transition-all hover:border-cyan-300 hover:bg-cyan-50"><Wallet aria-hidden="true" className="h-4 w-4 text-cyan-700" /> View invoices and pay</Link>
        </Reveal>
        <Reveal delay={0.1}>
          <section className={`${CARD} ${LIFT} flex h-full flex-col`}>
            <div className="flex items-center justify-between"><h2 className={H2}>Stock Summary</h2><Link href={`/client/stock?${q}`} className={LINK}>View inventory <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></Link></div>
            {!stock.ok ? <p className="py-16 text-center text-sm text-slate-500">Not available right now.</p> : items.length === 0 ? <p className="py-16 text-center text-sm text-slate-500">No stock is held for your account yet.</p> : (
              <div className="mt-3 flex flex-wrap items-center gap-5 sm:flex-nowrap">
                <WhenVisible className="h-44 w-44 shrink-0"><AgingDonut slices={[{ label: 'Available', cents: available, color: '#14b8a6' }, { label: 'Reserved', cents: reserved, color: '#f59e0b' }]} centre={String(available)} caption="Available" /></WhenVisible>
                <ul className="min-w-0 flex-1 divide-y divide-slate-100 text-sm">
                  {[...items].sort((a, b) => b.available - a.available).slice(0, 4).map((i) => (
                    <li key={i.sku_mapping_id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="truncate text-slate-700">{i.product_name} {packLabel(i.spec ?? '')}</span>
                      <span className={`shrink-0 rounded-lg px-2.5 py-0.5 text-sm font-bold ${i.available > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{i.available}</span>
                    </li>
                  ))}
                  <li className="pt-2.5 text-xs text-slate-500">{items.length} product{items.length === 1 ? '' : 's'} · {reserved} unit{reserved === 1 ? '' : 's'} reserved</li>
                </ul>
              </div>
            )}
          </section>
        </Reveal>
      </div>
    </div>
  );
}
