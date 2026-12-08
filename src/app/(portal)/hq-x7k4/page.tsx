import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, Building2, CheckCircle2, ChevronRight, ClipboardCheck, Coins, FileText, Package, PauseCircle, ShoppingCart, Truck, UserCheck, Zap, FilePlus2, CreditCard, PackageCheck, Landmark, type LucideIcon } from 'lucide-react';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminDashboard, type AdminDashboard } from '@/lib/portal/admin-ops/server';
import { buildOverview, parseRange } from '@/lib/portal/admin-ops/overview';
import { DateRangeControls } from '@/components/portal/admin/date-range';
import { formatCents } from '@/lib/portal/billing/invoices';
import { percent } from '@/lib/portal/admin-ops/model';
import { messageFor } from '@/lib/portal/commerce/messages';
import { AgingDonut, TickGauge, TrendChart } from '@/components/portal/admin/charts';
import { ExportButton } from '@/components/portal/admin/export-button';
import { CountUp, Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.overview.title };

const BUCKETS = [['current', 'Not yet due', '#14b8a6'], ['1-30', '1-30 days late', '#f59e0b'], ['31-60', '31-60 days late', '#f97316'], ['61-90', '61-90 days late', '#ef4444'], ['90+', 'Over 90 days late', '#9f1239']] as const;

const card = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const lift = 'transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]';

function Kpi({ tone, icon: Icon, label, children, hint, href }: { tone: 'blue' | 'violet' | 'orange' | 'red' | 'green'; icon: LucideIcon; label: string; children: React.ReactNode; hint: React.ReactNode; href?: string }) {
  const t = {
    blue: ['from-sky-50 to-white', 'bg-sky-100 text-sky-600'], violet: ['from-violet-50 to-white', 'bg-violet-100 text-violet-600'], orange: ['from-orange-50 to-white', 'bg-orange-100 text-orange-500'],
    red: ['from-rose-50 to-white', 'bg-rose-100 text-rose-500'], green: ['from-emerald-50 to-white', 'bg-emerald-100 text-emerald-600'],
  }[tone];
  const body = (
    <div className={`h-full rounded-2xl border border-white bg-gradient-to-br ${t[0]} p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] ${lift}`}>
      <div className="flex items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${t[1]}`}><Icon aria-hidden="true" className="h-5 w-5" /></span>
        <p className="text-sm font-medium text-slate-700">{label}</p>
      </div>
      <p className="mt-4 font-portal-heading text-[32px] font-extrabold leading-none tracking-tight text-slate-900">{children}</p>
      <p className="mt-3 text-sm text-slate-500">{hint}</p>
    </div>
  );
  return href ? <Link href={href} prefetch={false} className="block h-full rounded-2xl focus-visible:outline-offset-4">{body}</Link> : body;
}

function Panel({ title, href, icon: Icon, tint, children, className = '' }: { title: string; href?: string; icon?: LucideIcon; tint?: string; children: React.ReactNode; className?: string }) {
  const head = (
    <div className="flex items-center gap-3">
      {Icon && <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tint}`}><Icon aria-hidden="true" className="h-[18px] w-[18px]" /></span>}
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">{title}</h2>
      {href && <ChevronRight aria-hidden="true" className="ml-auto h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />}
    </div>
  );
  return (
    <section className={`relative ${card} p-5 ${className}`}>
      {href ? <Link href={href} prefetch={false} className="group block">{head}</Link> : head}
      <div className="mt-3">{children}</div>
    </section>
  );
}

const Row = ({ label, value, tone, href }: { label: string; value: number; tone?: 'blue' | 'amber' | 'green'; href?: string }) => {
  const pill = value === 0 && !tone ? 'text-slate-900' : tone === 'amber' && value ? 'bg-amber-100 text-amber-700' : tone === 'green' ? 'bg-emerald-100 text-emerald-700' : tone === 'blue' ? 'bg-sky-100 text-sky-700' : 'text-slate-900';
  const inner = (
    <>
      <span className="text-[15px] text-slate-700">{label}</span>
      <span className={`min-w-8 rounded-lg px-2.5 py-0.5 text-center text-sm font-bold ${pill}`}>{value}</span>
    </>
  );
  const cls = 'flex items-center justify-between border-b border-slate-100 py-2 last:border-0';
  return href ? <Link href={href} prefetch={false} className={`${cls} transition-colors hover:text-sky-700`}>{inner}</Link> : <div className={cls}>{inner}</div>;
};

const QUICK = [
  { label: 'Create Invoice', href: '/hq-x7k4/invoices', icon: FilePlus2, c: 'text-blue-600' },
  { label: 'Record Payment', href: '/hq-x7k4/invoices/payments', icon: CreditCard, c: 'text-indigo-600' },
  { label: 'Accept Orders', href: '/hq-x7k4/fulfillment/orders?status=pending', icon: PackageCheck, c: 'text-orange-500' },
  { label: 'Add Organization', href: '/hq-x7k4/pricing', icon: Building2, c: 'text-sky-600' },
  { label: 'Review Applications', href: '/hq-x7k4/applications', icon: UserCheck, c: 'text-blue-600' },
] as const;

const ORG_TILES = [
  { label: 'Active', icon: CheckCircle2, bg: 'from-emerald-50', ic: 'text-emerald-600', num: 'text-emerald-700', value: (d: AdminDashboard) => d.organizations.active },
  { label: 'Live for fulfillment', icon: Package, bg: 'from-sky-50', ic: 'text-sky-600', num: 'text-slate-900', value: (d: AdminDashboard) => d.organizations.live },
  { label: 'Suspended', icon: PauseCircle, bg: 'from-rose-50', ic: 'text-rose-500', num: 'text-rose-600', value: (d: AdminDashboard) => d.organizations.suspended },
] as const;

/** Operations and finance dashboard. Everyone with org.read sees operations; money figures appear only for staff who may read billing. */
export default async function Page({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  await requireStaffCapability('/hq-x7k4', 'org.read');
  const t = portalCopy.admin.modules.overview;
  const range = parseRange(searchParams ?? {});
  const res = await adminDashboard();
  if (!res.ok) {
    return (
      <>
        <h1 className="font-portal-heading text-[34px] font-extrabold text-slate-900">{t.title}</h1>
        <p role="alert" className="mt-3 text-sm text-red-700">{messageFor(res.code)}</p>
      </>
    );
  }
  const d = res.data;
  const f = d.finance;
  const fo = d.fulfillment.by_status;
  const ord = d.orders.by_status;
  const ov = await buildOverview(range, { finance: !!f, applications: d.applications_new !== null });
  const approval = ov.decided ? Math.round((ov.approved / ov.decided) * 100) : null;
  const awaiting = f ? f.pending_payments_count : 0;
  const today = new Date().toISOString().slice(0, 10);
  const span = `${range.days} day${range.days === 1 ? '' : 's'}`;
  const exportRows: (readonly [string, string | number])[] = [
    ['Range', `${range.from} to ${range.to}`],
    ...(f ? ([[`Invoiced (${span})`, formatCents(ov.invoicedCents)], [`Collected (${span})`, formatCents(ov.collectedCents)], ['Outstanding', formatCents(f.outstanding_cents)], ['Overdue', formatCents(f.overdue_cents)], ['Payments awaiting confirmation', f.pending_payments_count]] as const) : []),
    ['Orders placed today', d.orders.today], ['Orders last 7 days', d.orders.last_7_days], ['Orders waiting for confirmation', ord.placed ?? 0], ['Orders in processing', (ord.confirmed ?? 0) + (ord.processing ?? 0)],
    ['Fulfillment to accept', fo.pending ?? 0], ['Open exceptions', d.fulfillment.open_exceptions],
    ['Organizations active', d.organizations.active], ['Organizations live for fulfillment', d.organizations.live], ['Organizations suspended', d.organizations.suspended],
  ];

  return (
    <div className="space-y-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
            <p className="text-[15px] text-slate-500">{t.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DateRangeControls from={range.from} to={range.to} today={today} />
            <ExportButton rows={exportRows} />
          </div>
        </div>
      </Reveal>

      {f && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Reveal delay={0.04}><Kpi tone="blue" icon={FileText} label={`Invoiced (${span})`} hint={`${ov.invoicedCount} invoice${ov.invoicedCount === 1 ? '' : 's'} issued`}><CountUp key={`i${range.from}${range.to}`} value={ov.invoicedCents} kind="money" /></Kpi></Reveal>
          <Reveal delay={0.09}><Kpi tone="violet" icon={Coins} label={`Collected (${span})`} hint={`${percent(ov.collectedCents, ov.invoicedCents)}% of invoiced`}><CountUp key={`c${range.from}${range.to}`} value={ov.collectedCents} kind="money" /></Kpi></Reveal>
          <Reveal delay={0.14}><Kpi tone="orange" icon={Landmark} label="Outstanding" href="/hq-x7k4/invoices" hint={`${f.outstanding_count} invoice${f.outstanding_count === 1 ? '' : 's'}`}><CountUp value={f.outstanding_cents} kind="money" /></Kpi></Reveal>
          <Reveal delay={0.19}><Kpi tone="red" icon={AlertTriangle} label="Overdue" hint={`${f.overdue_count} invoice${f.overdue_count === 1 ? '' : 's'}`}><CountUp value={f.overdue_cents} kind="money" /></Kpi></Reveal>
          <Reveal delay={0.24}><Kpi tone="green" icon={CheckCircle2} label="Awaiting confirmation" href="/hq-x7k4/invoices/payments" hint={awaiting ? `${formatCents(f.pending_payments_cents)} reported` : 'Nothing to reconcile'}><CountUp value={awaiting} kind="int" /></Kpi></Reveal>
        </div>
      )}

      <Reveal delay={0.28}>
        <section aria-label="Quick Actions">
          <h2 className="mb-3 flex items-center gap-2 font-portal-heading text-lg font-bold text-slate-900"><Zap aria-hidden="true" className="h-5 w-5 text-cyan-500" />Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {QUICK.map((q) => (
              <Link key={q.label} href={q.href} prefetch={false} className="group flex flex-col items-center gap-2.5 rounded-2xl border border-white bg-white px-2 py-5 text-center text-sm font-medium leading-tight text-slate-700 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-[0_14px_34px_rgba(6,182,212,0.18)]">
                <q.icon aria-hidden="true" className={`h-7 w-7 transition-transform duration-300 group-hover:scale-110 ${q.c}`} />
                {q.label}
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      {f && (
        <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
          <Reveal delay={0.1}>
            <section className={`${card} h-full p-5`}>
              <div className="flex items-center justify-between">
                <h2 className="font-portal-heading text-lg font-bold text-slate-900">Invoice &amp; Payment Trend</h2>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-600" />Invoiced</span>
                  <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-green-500" />Collected</span>
                </div>
              </div>
              <div className="mt-3">
                {ov.series?.length ? <TrendChart key={`${range.from}${range.to}`} points={ov.series} /> : <p className="py-16 text-center text-sm text-slate-500">The trend could not be loaded. Reload the page to try again.</p>}
              </div>
              {ov.sampleLimited && <p className="mt-2 text-xs text-slate-400">Based on the most recent 200 invoices and payments; very old activity in a long range may be missing.</p>}
            </section>
          </Reveal>
          <Reveal delay={0.16}>
            <section className={`${card} h-full p-5`}>
              <h2 className="font-portal-heading text-lg font-bold text-slate-900">Receivables Aging</h2>
              <div className="mt-3 flex flex-wrap items-center gap-5 sm:flex-nowrap">
                <AgingDonut slices={BUCKETS.map(([k, label, color]) => ({ label, color, cents: f.aging[k]?.cents ?? 0 }))} centre={formatCents(f.outstanding_cents).replace(/\.\d\d$/, '')} caption="Outstanding" />
                <ul className="min-w-0 flex-1 space-y-2.5 text-sm">
                  {BUCKETS.map(([k, label, color]) => {
                    const cents = f.aging[k]?.cents ?? 0;
                    return (
                      <li key={k} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
                        <span className="flex-1 truncate text-slate-700">{label}</span>
                        <span className="font-semibold text-slate-900">{formatCents(cents)}</span>
                        <span className="w-14 text-right text-xs text-slate-400">({percent(cents, f.outstanding_cents)}%)</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          </Reveal>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal delay={0.05}>
          <Panel title="Orders" href="/hq-x7k4/orders" icon={ShoppingCart} tint="bg-indigo-100 text-indigo-600" className={`h-full ${lift}`}>
            <Row label="Placed today" value={d.orders.today} />
            <Row label="Last 7 days" value={d.orders.last_7_days} />
            <Row label="Waiting for confirmation" value={ord.placed ?? 0} tone="amber" href="/hq-x7k4/orders?status=placed" />
            <Row label="In processing" value={(ord.confirmed ?? 0) + (ord.processing ?? 0)} tone="blue" />
          </Panel>
        </Reveal>
        <Reveal delay={0.1}>
          <Panel title="Fulfillment" href="/hq-x7k4/fulfillment/orders" icon={Truck} tint="bg-emerald-100 text-emerald-600" className={`h-full ${lift}`}>
            <Row label="To accept" value={fo.pending ?? 0} tone="blue" href="/hq-x7k4/fulfillment/orders?status=pending" />
            <Row label="To allocate or pick" value={(fo.queued ?? 0) + (fo.allocated ?? 0) + (fo.picked ?? 0)} />
            <Row label="To pack or ship" value={(fo.packed ?? 0) + (fo.ready ?? 0)} />
            <Row label="Open exceptions" value={d.fulfillment.open_exceptions} tone="green" />
          </Panel>
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Reveal delay={0.05}>
          <Panel title="Organizations" icon={Building2} tint="bg-blue-100 text-blue-600" className="h-full">
            <Link href="/hq-x7k4/organizations" prefetch={false} className="absolute right-5 top-5 hidden text-sm font-medium text-blue-600 hover:underline sm:block">All organizations →</Link>
            <div className="grid gap-3 sm:grid-cols-3">
              {ORG_TILES.map(({ label, icon: Icon, bg, ic, num, value }) => (
                <div key={label} className={`rounded-xl bg-gradient-to-br ${bg} to-white p-4 ${lift}`}>
                  <Icon aria-hidden="true" className={`h-5 w-5 ${ic}`} />
                  <p className="mt-2 text-sm text-slate-700">{label}</p>
                  <p className={`mt-1 font-portal-heading text-4xl font-extrabold ${num}`}><CountUp value={value(d)} kind="int" /></p>
                </div>
              ))}
            </div>
          </Panel>
        </Reveal>
        <Reveal delay={0.1}>
          <Panel title="Application Approval Rate" icon={ClipboardCheck} tint="bg-teal-100 text-teal-600" className="h-full">
            {approval === null ? (
              <p className="py-10 text-center text-sm text-slate-500">{d.applications_new === null ? 'Application figures are visible to staff who can review applications.' : 'No applications were decided in this range.'}</p>
            ) : (
              <div>
                <TickGauge key={`${range.from}${range.to}${approval}`} percent={approval} target={80} />
                <p className="-mt-1 text-center text-sm text-slate-500">{approval >= 80 ? 'On track' : 'Below'} for 80% target · {ov.approved} of {ov.decided} approved</p>
              </div>
            )}
          </Panel>
        </Reveal>
      </div>

      {!d.can_see_finance && <p className="text-xs text-slate-500">Money figures are visible to finance and administrators.</p>}
    </div>
  );
}
