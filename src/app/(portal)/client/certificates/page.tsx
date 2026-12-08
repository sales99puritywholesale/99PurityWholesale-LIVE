import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { certificatesList } from '@/lib/portal/aftersales/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { dateOnly } from '@/components/portal/billing-ui';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Download, FileBadge } from 'lucide-react';
import { Card, Empty, Header, Pill, QUIET } from '@/components/portal/client/kit';
import { downloadCertificateAction } from './actions';

export const metadata: Metadata = { title: portalCopy.client.modules.certificates.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/certificates');
  const t = portalCopy.client.modules.certificates;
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
  const list = await certificatesList(org.id);
  const certificates = list.ok ? list.data.certificates : [];
  return (
    <div className="space-y-5">
      <Header title={t.title} description={`${t.description} Organization: ${org.name}.`} />
      <Flash sp={searchParams} stepUpNext="/client" />
      {!list.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(list.code)}</p>}
      <Card title="Certificates of analysis" icon={FileBadge}>
        {certificates.length === 0 ? <Empty icon={FileBadge}>{list.ok ? t.empty : 'Nothing to show.'}</Empty> : (
          <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {certificates.map((c) => (
              <li key={c.id} className="flex flex-col rounded-xl border border-slate-100 p-4 transition-all hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-md">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600"><FileBadge className="h-5 w-5" /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900">{c.title}</span>
                    <span className="block text-xs text-slate-500">{[c.product_name, c.lot_number ? `lot ${c.lot_number}` : null, c.order_number ? `order ${c.order_number}` : null].filter(Boolean).join(' · ')}</span>
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">{c.issued_on ? `Issued ${c.issued_on}` : `Added ${dateOnly(c.created_at)}`}</span>
                  {c.status === 'published' ? (
                    <form action={downloadCertificateAction}>
                      <input type="hidden" name="organizationId" value={org.id} />
                      <input type="hidden" name="id" value={c.id} />
                      <button type="submit" className={QUIET}><Download aria-hidden="true" className="h-4 w-4" />Download</button>
                    </form>
                  ) : <Pill tone="off">Withdrawn</Pill>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-slate-500">A withdrawn certificate was replaced or corrected by our team and can no longer be downloaded. Contact your account manager with questions about a lot.</p>
      </Card>
    </div>
  );
}
