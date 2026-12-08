import type { Metadata } from 'next';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminTemplatesList } from '@/lib/portal/aftersales/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { NotificationsBoard } from '@/components/portal/admin/notifications-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: 'Notifications' };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/notifications', 'flags.read');
  const ctx = await getStaffAccessContext();
  const templates = await adminTemplatesList();
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/notifications" />
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Notifications</h1>
        <p className="text-[15px] text-slate-500">The e-mails the portal sends, and the wording you can edit.</p>
      </Reveal>
      <Reveal delay={0.05}>
        <NotificationsBoard templates={templates.ok ? templates.data.templates : []} templatesError={templates.ok ? null : messageFor(templates.code)} canEdit={evaluateCapability(ctx, 'flags.write').allowed} />
      </Reveal>
    </div>
  );
}
