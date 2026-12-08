import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, FileText, Users, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminAuditList } from '@/lib/portal/admin-ops/server';
import { AUDIT_FILTERS, isAuditPrefix } from '@/lib/portal/admin-ops/model';
import { messageFor } from '@/lib/portal/commerce/messages';
import { one, type Sp } from '@/components/portal/commerce-ui';
import { AuditBoard } from '@/components/portal/admin/audit-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: 'Audit log' };

function Stat({ icon, tone, value, label }: { icon: ReactNode; tone: string; value: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white px-5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div><p className="font-portal-heading text-2xl font-extrabold leading-tight text-slate-900">{value}</p><p className="text-xs text-slate-500">{label}</p></div>
    </div>
  );
}

/** Read-only view of the append-only audit log: who did what, to which record, with which outcome. Denied attempts are recorded too. */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/audit', 'audit.read');
  const raw = one(searchParams.prefix) ?? '';
  const prefix = isAuditPrefix(raw) ? raw : '';
  const res = await adminAuditList(prefix === '' ? null : prefix, null);
  const events = res.ok ? res.data.events : [];
  const ok = events.filter((e) => e.outcome === 'success').length;
  const people = new Set(events.map((e) => e.actor_email ?? e.actor_kind)).size;
  const ic = 'h-6 w-6';
  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">Audit log</h1>
        <p className="text-[15px] text-slate-500">Every sensitive action, by staff and customers. Entries cannot be changed or deleted.</p>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>}
      <Reveal delay={0.05}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={<FileText aria-hidden="true" className={ic} />} tone="bg-cyan-50 text-cyan-600" value={events.length} label="Events (latest)" />
          <Stat icon={<CheckCircle2 aria-hidden="true" className={ic} />} tone="bg-emerald-100 text-emerald-600" value={ok} label="Successful" />
          <Stat icon={<XCircle aria-hidden="true" className={ic} />} tone="bg-rose-100 text-rose-600" value={events.length - ok} label="Denied or failed" />
          <Stat icon={<Users aria-hidden="true" className={ic} />} tone="bg-sky-100 text-sky-600" value={people} label="Actors" />
        </div>
      </Reveal>
      <nav aria-label="Filter by action" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {AUDIT_FILTERS.map((f) => (
          <Link key={f.prefix || 'all'} aria-current={prefix === f.prefix ? 'page' : undefined} href={f.prefix ? `/hq-x7k4/audit?prefix=${encodeURIComponent(f.prefix)}` : '/hq-x7k4/audit'}
            className={`border-b-2 px-3.5 py-3 text-sm font-medium transition-colors ${prefix === f.prefix ? 'border-cyan-500 text-cyan-700' : 'border-transparent text-slate-600 hover:text-slate-900'}`}>{f.label}</Link>
        ))}
      </nav>
      <Reveal delay={0.1}><AuditBoard events={events} today={new Date().toISOString().slice(0, 10)} /></Reveal>
    </div>
  );
}
