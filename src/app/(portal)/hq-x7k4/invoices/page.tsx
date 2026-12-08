import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminInvoicesList, billingMessageFor } from '@/lib/portal/billing/server';
import { agingBucket, isInvoiceStatus, type AgingBucket } from '@/lib/portal/billing/invoices';
import { one, type Sp } from '@/components/portal/commerce-ui';
import { InvoicesBoard } from '@/components/portal/admin/invoices-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.invoices.title };

const BUCKETS: readonly AgingBucket[] = ['current', '1-30', '31-60', '61-90', '90+'];

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/invoices', 'org.billing.read');
  const t = portalCopy.admin.modules.invoices;
  const raw = one(searchParams.status);
  const res = await adminInvoicesList(null);
  const rows = res.ok ? res.data.invoices : [];
  const now = new Date();
  // aging of what is still owed (open and partially paid invoices), by days past due
  const aging = BUCKETS.map((b) => ({ id: b, label: b === 'current' ? 'Not yet due' : `${b.replace('-', '–')} days late`, cents: 0, count: 0 }));
  for (const r of rows) {
    if (r.status !== 'open' && r.status !== 'partially_paid') continue;
    const slot = aging.find((a) => a.id === agingBucket(r.status, new Date(r.due_at), now));
    if (slot) { slot.count += 1; slot.cents += r.total_cents - r.paid_cents; }
  }
  return (
    <div className="space-y-4">
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
        <p className="text-[15px] text-slate-500">{t.description}</p>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-rose-600">{billingMessageFor(res.code)}</p>}
      <InvoicesBoard rows={rows} aging={aging} initial={isInvoiceStatus(raw) ? raw : 'all'} capped={rows.length >= 200} />
    </div>
  );
}
