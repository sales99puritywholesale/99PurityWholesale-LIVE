import type { Metadata } from 'next';
import { Building2, PackageX, Percent } from 'lucide-react';
import type { ReactNode } from 'react';
import { portalCopy } from '@/lib/portal/copy';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { adminOrgsList, messageFor } from '@/lib/portal/commerce/server';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { PricingOrgsBoard } from '@/components/portal/admin/pricing-orgs-board';
import { Reveal } from '@/components/portal/admin/motion';

export const metadata: Metadata = { title: portalCopy.admin.modules.pricing.title };

function Stat({ icon, tone, value, label }: { icon: ReactNode; tone: string; value: ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3 shadow-sm">
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div><p className="font-portal-heading text-lg font-extrabold leading-tight text-slate-900">{value}</p><p className="text-xs text-slate-500">{label}</p></div>
    </div>
  );
}

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireStaffCapability('/hq-x7k4/pricing', 'org.manage');
  const t = portalCopy.admin.modules.pricing;
  const res = await adminOrgsList();
  const orgs = res.ok ? res.data.organizations : [];
  const empty = orgs.filter((o) => o.assigned_products === 0).length;
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} />
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{t.title}</h1><p className="text-[15px] text-slate-500">{t.description}</p></div>
          {res.ok && (
            <div className="flex flex-wrap gap-3">
              <Stat icon={<Building2 aria-hidden="true" className="h-5 w-5" />} tone="bg-cyan-50 text-cyan-600" value={orgs.length} label="Organizations" />
              <Stat icon={<Percent aria-hidden="true" className="h-5 w-5" />} tone="bg-sky-100 text-sky-600" value={orgs.filter((o) => o.rules > 0).length} label="With markup rules" />
              <Stat icon={<PackageX aria-hidden="true" className="h-5 w-5" />} tone={empty ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'} value={empty} label="Without a catalog" />
            </div>
          )}
        </div>
      </Reveal>
      {!res.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>}
      <Reveal delay={0.05}><PricingOrgsBoard orgs={orgs} /></Reveal>
    </div>
  );
}
