import type { Metadata } from 'next';
import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { AlertTriangle, CheckCircle2, PackagePlus, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminInventoryOverview, adminMovementsList, adminReceiptsList, adminStockList } from '@/lib/portal/inventory/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { dateOnly } from '@/components/portal/billing-ui';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { InventoryBoard } from '@/components/portal/admin/inventory-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.inventory.title };

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

function Card({ icon, tone, label, value, hint }: { icon: ReactNode; tone: string; label: string; value: ReactNode; hint: string }) {
  return (
    <div className={`${panel} flex h-full items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div><p className="text-sm text-slate-600">{label}</p><p className="font-portal-heading text-2xl font-extrabold leading-tight text-slate-900">{value}</p><p className="text-xs text-slate-500">{hint}</p></div>
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/inventory', 'org.read');
  const t = portalCopy.admin.modules.inventory;
  const [overview, stock, receipts, moves] = await Promise.all([adminInventoryOverview(), adminStockList(), adminReceiptsList('expected'), adminMovementsList()]);
  const ctx = await getStaffAccessContext();
  const expected = receipts.ok ? receipts.data.receipts : [];
  const drift = overview.ok ? overview.data.drift_count : null;
  const now = new Date().toISOString();
  const tab = 'px-4 py-3 text-sm font-medium';
  const icon = 'h-6 w-6';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/inventory" />
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1><p className="text-[15px] text-slate-500">{t.description}</p></div>
          {expected[0] && <Link href={`/hq-x7k4/inventory/receipts/${expected[0].id}`} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5"><PackagePlus aria-hidden="true" className="h-4 w-4" />Receive inbound</Link>}
        </div>
        <nav aria-label="Inventory sections" className="mt-3 flex flex-wrap gap-x-1 border-b border-slate-200">
          <span aria-current="page" className={`${tab} border-b-2 border-cyan-500 text-cyan-700`}>Overview</span>
          <Link href="/hq-x7k4/inventory/certificates" className={`${tab} text-slate-600 hover:text-slate-900`}>Certificates</Link>
          <Link href="/hq-x7k4/fulfillment/orders" className={`${tab} text-slate-600 hover:text-slate-900`}>Fulfillment orders</Link>
        </nav>
      </Reveal>
      {!overview.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(overview.code)}</p>}
      {overview.ok && (
        <div className="grid gap-4 md:grid-cols-3">
          <Reveal delay={0.04}><Card icon={<Truck aria-hidden="true" className={icon} />} tone="bg-sky-100 text-sky-600" label="Inbound shipments" value={overview.data.open_receipts} hint="Expected" /></Reveal>
          <Reveal delay={0.08}><Card icon={<AlertTriangle aria-hidden="true" className={icon} />} tone={overview.data.open_exceptions ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'} label="Open exceptions" value={overview.data.open_exceptions} hint={overview.data.open_exceptions ? 'Require attention' : 'Nothing to resolve'} /></Reveal>
          <Reveal delay={0.12}><Card icon={<CheckCircle2 aria-hidden="true" className={icon} />} tone={drift === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'} label="Inventory status" value={<span className="text-lg">{drift === 0 ? 'Balances match the ledger' : `${drift} balance(s) differ from the ledger`}</span>} hint={`Checked ${now.slice(0, 16).replace('T', ' ')} UTC`} /></Reveal>
        </div>
      )}
      <InventoryBoard
        stock={stock.ok ? stock.data.rows : []}
        moves={moves.ok ? moves.data.movements : []}
        warehouses={overview.ok ? overview.data.warehouses : []}
        canAdjust={evaluateCapability(ctx, 'inventory.adjust').allowed}
        canSetup={evaluateCapability(ctx, 'org.manage').allowed}
        today={now.slice(0, 10)}
        adjustKey={randomUUID()}
        receipts={
          <Reveal delay={0.06}>
            <section className={`${panel} p-5`}>
              <h2 className="flex items-center gap-2 font-portal-heading text-lg font-bold text-slate-900"><Truck aria-hidden="true" className="h-5 w-5 text-cyan-600" />Inbound shipments to receive</h2>
              {expected.length > 0 ? (
                <ul className="mt-2 divide-y divide-slate-100 text-sm">
                  {expected.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="text-slate-900"><span className="font-semibold">{r.reference}</span> · {r.organization_name} ({r.organization_code}) <span className="block text-xs text-slate-500">{r.units.toLocaleString('en-US')} units, announced {dateOnly(r.created_at)}</span></span>
                      <Link className="rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700 transition-all hover:-translate-y-0.5 hover:shadow" href={`/hq-x7k4/inventory/receipts/${r.id}`}>Receive</Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="py-8 text-center text-sm text-slate-500">Nothing is waiting to be received.</p>}
            </section>
          </Reveal>
        }
      />
    </div>
  );
}
