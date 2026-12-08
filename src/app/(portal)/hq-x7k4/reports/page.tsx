import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminReport } from '@/lib/portal/aftersales/server';
import { adminReportDashboard, type ReportDashboard } from '@/lib/portal/aftersales/dashboard';
import { defaultPeriod, periodOk, reportDef, type ReportColumn, type ReportKey } from '@/lib/portal/aftersales/model';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { ReportsBoard, type ReportTable } from '@/components/portal/admin/reports-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.reports.title };

const col = (key: string, label: string, kind: ReportColumn['kind'] = 'text'): ReportColumn => ({ key, label, kind });
type Extra = 'orders' | 'products' | 'payouts';
const EXTRA: Record<Extra, { title: string; hint: string; share?: string; columns: ReportColumn[] }> = {
  orders: { title: 'Orders', hint: 'Every order placed in the period.', columns: [col('order_number', 'Order'), col('organization_name', 'Organization'), col('placed_on', 'Placed', 'date'), col('status', 'Status'), col('total_cents', 'Total', 'cents')] },
  products: { title: 'Sales by product', hint: 'Product lines of orders placed in the period, cancelled orders excluded.', share: 'total_cents', columns: [col('product_name', 'Product'), col('spec', 'Size'), col('sku', 'SKU'), col('quantity', 'Units', 'int'), col('total_cents', 'Total', 'cents')] },
  payouts: { title: 'Payout history', hint: 'Commission payouts sent in the period.', columns: [col('paid_on', 'Sent on', 'date'), col('organization_name', 'Organization'), col('method', 'Method'), col('reference', 'Reference'), col('amount_cents', 'Amount', 'cents')] },
};
const TABS = [
  { id: 'overview', label: 'Overview' }, { id: 'sales', label: 'Sales' }, { id: 'products', label: 'Products' }, { id: 'orders', label: 'Orders' }, { id: 'receivables', label: 'Receivables' },
  { id: 'inventory', label: 'Inventory' }, { id: 'commissions', label: 'Commissions' }, { id: 'payouts', label: 'Payouts' },
] as const;

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/reports', 'org.read');
  const t = portalCopy.admin.modules.reports;
  const ctx = await getStaffAccessContext();
  const money = evaluateCapability(ctx, 'org.billing.read').allowed;
  const tabs = TABS.filter((x) => money || x.id === 'inventory');
  const tab = tabs.find((x) => x.id === one(searchParams.tab))?.id ?? tabs[0]!.id;
  const today = new Date();
  const dflt = defaultPeriod(today);
  const fromQ = one(searchParams.from) ?? dflt.from;
  const toQ = one(searchParams.to) ?? dflt.to;
  const valid = periodOk(fromQ, toQ, today);
  const { from, to } = valid ? { from: fromQ, to: toQ } : dflt;

  const key: ReportKey | null = tab === 'overview' ? 'sales' : reportDef(tab)?.key ?? null;
  const def = key ? reportDef(key)! : null;
  const [report, dash] = await Promise.all([
    def ? adminReport(def.key, def.usesPeriod ? from : null, def.usesPeriod ? to : null) : Promise.resolve(null),
    tab === 'overview' || tab in EXTRA ? adminReportDashboard(from, to) : Promise.resolve(null),
  ]);
  const data: ReportDashboard | null = dash?.ok ? dash.data : null;

  let table: ReportTable | null = null;
  if (def && report?.ok) {
    table = { title: def.title, hint: def.description, file: `${def.key}-${report.data.from}-${report.data.to}.csv`, columns: def.columns, rows: report.data.rows, truncated: report.data.truncated, share: def.key === 'sales' ? 'total_cents' : undefined };
  } else if (tab in EXTRA && data) {
    const x = EXTRA[tab as Extra];
    const rows = data[tab as Extra];
    table = { ...x, file: `${tab}-${from}-${to}.csv`, rows, truncated: rows.length >= 2000 };
  }
  const error = [report, dash].find((r) => r && !r.ok);

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
        <p className="text-[15px] text-slate-500">{t.description}</p>
      </Reveal>
      {!valid && <p role="alert" className="text-sm text-rose-600">Those dates are not valid (at most 366 days). Showing the last 30 days.</p>}
      {error && !error.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(error.code)}</p>}
      <Reveal delay={0.05}>
        <ReportsBoard tabs={tabs} tab={tab} from={from} to={to} today={today.toISOString().slice(0, 10)} usesPeriod={def ? def.usesPeriod || tab === 'overview' : true}
          data={data} orgs={tab === 'overview' && report?.ok ? report.data.rows : []} table={table} />
      </Reveal>
    </div>
  );
}
