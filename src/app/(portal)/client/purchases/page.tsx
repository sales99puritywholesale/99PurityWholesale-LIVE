import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { billingSummary } from '@/lib/portal/billing/server';
import { customerInvoicesPage } from '@/lib/portal/commerce/customer-orders';
import { INVOICE_TABS, listQuery } from '@/lib/portal/commerce/list-query';
import { feeScheduleCurrent } from '@/lib/portal/admin-ops/server';
import { formatFee } from '@/lib/portal/admin-ops/model';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { InvoicesBoard } from '@/components/portal/client/invoices-board';
import { exportInvoicesAction } from '../export-actions';

export const metadata: Metadata = { title: portalCopy.client.modules.invoices.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/purchases');
  const t = portalCopy.client.modules.invoices;
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <NoOrganization />
      </>
    );
  }
  const query = listQuery((k) => one(searchParams[k]), INVOICE_TABS);
  const [data, sum, schedule] = await Promise.all([customerInvoicesPage(org.id, query), billingSummary(org.id), feeScheduleCurrent()]);
  if (!data) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <p role="alert" className="text-sm text-portal-danger">Your invoices could not be loaded. Please try again shortly.</p>
      </>
    );
  }
  const fees = schedule.ok ? schedule.data.fees.map((f) => ({ code: f.code, name: f.name, note: f.note, price: formatFee(f.amount_cents, f.unit) })) : [];
  return (
    <InvoicesBoard key={org.id} organization={{ id: org.id, name: org.name }} data={data} query={query} fees={fees} title={t.title}
      canReport={sum.ok && sum.data.can_report_payment} now={new Date().toISOString()} exportRows={exportInvoicesAction} />
  );
}
