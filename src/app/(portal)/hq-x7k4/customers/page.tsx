import type { Metadata } from 'next';
import { Building2, Crown, User, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminCustomersList } from '@/lib/portal/admin-ops/server';
import { adminOrgsList } from '@/lib/portal/commerce/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { CustomersBoard } from '@/components/portal/admin/customers-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.customers.title };

function Stat({ icon, tone, value, label }: { icon: ReactNode; tone: string; value: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white px-5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow">
      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div><p className="font-portal-heading text-2xl font-extrabold leading-tight text-slate-900">{value}</p><p className="text-xs text-slate-500">{label}</p></div>
    </div>
  );
}

/** Customer users with their organizations. Reading this list is itself written to the audit log (personal data). */
export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/customers', 'profiles.read.basic');
  const t = portalCopy.admin.modules.customers;
  const q = (one(searchParams.q) ?? '').trim().slice(0, 100);
  const ctx = await getStaffAccessContext();
  const canManage = evaluateCapability(ctx, 'members.manage').allowed && evaluateCapability(ctx, 'org.manage').allowed;
  const [res, orgs] = await Promise.all([adminCustomersList(q === '' ? null : q), canManage ? adminOrgsList() : Promise.resolve(null)]);
  const rows = res.ok ? res.data.customers : [];
  // one person can belong to several organizations
  const people = (list: typeof rows) => new Set(list.map((r) => r.user_id)).size;
  const ic = 'h-6 w-6';
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1>
        <p className="text-[15px] text-slate-500">{t.description}</p>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>}
      {res.ok && (
        <Reveal delay={0.05}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat icon={<Users aria-hidden="true" className={ic} />} tone="bg-cyan-50 text-cyan-600" value={people(rows)} label="Customers" />
            <Stat icon={<Crown aria-hidden="true" className={ic} />} tone="bg-amber-100 text-amber-600" value={people(rows.filter((r) => r.role === 'owner'))} label="Owners" />
            <Stat icon={<User aria-hidden="true" className={ic} />} tone="bg-sky-100 text-sky-600" value={people(rows.filter((r) => r.role === 'member'))} label="Members" />
            <Stat icon={<Building2 aria-hidden="true" className={ic} />} tone="bg-emerald-100 text-emerald-600" value={new Set(rows.map((r) => r.organization_id)).size} label="Organizations" />
          </div>
        </Reveal>
      )}
      <Reveal delay={0.1}>
        <CustomersBoard customers={rows} orgs={orgs?.ok ? orgs.data.organizations : []} showPhone={res.ok && res.data.can_see_phone && rows.some((r) => r.phone)} capped={rows.length >= 200} query={q} />
      </Reveal>
    </div>
  );
}
