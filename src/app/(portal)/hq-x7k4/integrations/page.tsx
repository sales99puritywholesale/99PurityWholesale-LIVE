import type { Metadata } from 'next';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, CheckCircle2, ExternalLink, FileText, KeyRound, Layers, Webhook, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminApiKeysList, adminDeliveriesOverview, adminIntegrationsList } from '@/lib/portal/integrations/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { OneTimeSecretForm } from '@/components/portal/one-time-secret';
import { IntegrationsBoard } from '@/components/portal/admin/integrations-board';
import { Reveal } from '@/components/portal/admin/motion';
import { createWorkerTokenAction } from '../integrations-actions';

export const metadata: Metadata = { title: portalCopy.admin.modules.integrations.title };

const panel = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';

function Stat({ icon, tone, label, value }: { icon: ReactNode; tone: string; label: string; value: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-100 p-4 transition-all hover:-translate-y-0.5 hover:shadow">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div className="min-w-0"><p className="text-xs text-slate-500">{label}</p><p className="font-portal-heading text-lg font-extrabold leading-tight text-slate-900">{value}</p></div>
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/integrations', 'org.read');
  const t = portalCopy.admin.modules.integrations;
  const [keys, overview, customer] = await Promise.all([adminApiKeysList(), adminDeliveriesOverview(), adminIntegrationsList()]);
  const ctx = await getStaffAccessContext();
  const canRevoke = evaluateCapability(ctx, 'org.manage').allowed;
  const canToken = evaluateCapability(ctx, 'flags.write').allowed;
  const d = overview.ok ? overview.data : null;
  // what needs attention, from real delivery figures
  const issues = d ? [
    ...(d.failed_24h > 0 ? [`${d.failed_24h} webhook deliveries failed in the last 24 hours.`] : []),
    ...(!d.worker_token_active ? ['No worker credential, so webhooks cannot be delivered.'] : []),
  ] : [];
  const ic = 'h-5 w-5';

  const delivery = (
    <section className={panel}>
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><Webhook aria-hidden="true" className="h-6 w-6" /></span>
        <div><h2 className="font-portal-heading text-lg font-bold text-slate-900">Webhook delivery</h2><p className="text-sm text-slate-500">Delivery status for outgoing webhooks.</p></div>
      </div>
      {!overview.ok && <p role="alert" className="mt-3 text-sm text-rose-600">{messageFor(overview.code)}</p>}
      {d && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={<KeyRound aria-hidden="true" className={ic} />} tone={d.worker_token_active ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'} label="Worker credential" value={<span className="text-base">{d.worker_token_active ? 'Set' : 'Not set'}</span>} />
          <Stat icon={<Layers aria-hidden="true" className={ic} />} tone="bg-sky-100 text-sky-600" label="Pending" value={d.pending} />
          <Stat icon={<CheckCircle2 aria-hidden="true" className={ic} />} tone="bg-emerald-100 text-emerald-600" label="Delivered (24 h)" value={d.delivered_24h} />
          <Stat icon={<XCircle aria-hidden="true" className={ic} />} tone="bg-rose-100 text-rose-600" label="Failed (24 h)" value={d.failed_24h} />
        </div>
      )}
      {canToken ? (
        <OneTimeSecretForm action={createWorkerTokenAction} label="Create worker credential" secretLabel="Worker credential" quiet modal className="mt-4 rounded-2xl bg-cyan-50/60 p-4">
          <p className="text-sm text-slate-600">The scheduler calls <code>/api/cron/webhooks</code> with <code>CRON_SECRET</code>; the route uses this credential (as <code>INTEGRATION_WORKER_TOKEN</code>) to claim deliveries. Creating a new one revokes the previous one.</p>
        </OneTimeSecretForm>
      ) : <p className="mt-3 text-xs text-slate-500">Only an administrator can create the worker credential.</p>}
    </section>
  );

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext="/hq-x7k4/integrations" />
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1><p className="text-[15px] text-slate-500">{t.description}</p></div>
          <Link href="/hq-x7k4/fulfillment" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300"><ArrowLeft aria-hidden="true" className="h-4 w-4" />Fulfillment onboarding</Link>
        </div>
      </Reveal>
      {!keys.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(keys.code)}</p>}
      <Reveal delay={0.05}>
        <div className="flex flex-wrap items-stretch gap-3">
          {d && (issues.length === 0 ? (
            <p className="flex min-w-[16rem] flex-1 items-center gap-3 rounded-2xl bg-emerald-50 px-5 py-3.5 text-sm text-emerald-800"><CheckCircle2 aria-hidden="true" className="h-5 w-5 shrink-0" />Integration health: no active issues found.</p>
          ) : (
            <div className="flex min-w-[16rem] flex-1 items-center gap-3 rounded-2xl bg-amber-50 px-5 py-3.5 text-sm text-amber-800"><AlertTriangle aria-hidden="true" className="h-5 w-5 shrink-0" /><div>{issues.map((x) => <p key={x}>{x}</p>)}</div></div>
          ))}
          <a href="/client/docs" target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-2.5 rounded-2xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:text-cyan-700"><FileText aria-hidden="true" className="h-4 w-4 text-cyan-600" />API and webhook documentation<ExternalLink aria-hidden="true" className="h-4 w-4 text-slate-400" /></a>
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <IntegrationsBoard keys={keys.ok ? keys.data.keys : []} failures={d?.recent_failures ?? []} canRevoke={canRevoke} delivery={delivery}
          endpoints={customer.ok ? customer.data.endpoints : null} connections={customer.ok ? customer.data.connections : null} />
      </Reveal>
    </div>
  );
}
