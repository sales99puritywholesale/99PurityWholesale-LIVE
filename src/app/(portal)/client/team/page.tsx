import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { orgMembersList } from '@/lib/portal/admin-ops/server';
import { messageFor } from '@/lib/portal/commerce/messages';
import { ShieldCheck, UserRound, Users } from 'lucide-react';
import { dateOnly } from '@/components/portal/billing-ui';
import { one, type Sp } from '@/components/portal/commerce-ui';
import { Card, Empty, Header, Pill, Stat } from '@/components/portal/client/kit';

export const metadata: Metadata = { title: portalCopy.client.modules.team.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/team');
  const t = portalCopy.client.modules.team;
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  const members = org ? await orgMembersList(org.id) : null;
  const list = members && members.ok ? members.data.members : [];
  return (
    <div className="space-y-5">
      <Header title={t.title} description={org ? `${t.description} Organization: ${org.name}.` : t.description} />
      {!org ? <Card><Empty icon={Users}>Your account is not a member of an organization yet.</Empty></Card> : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat icon={Users} tint="bg-sky-100 text-sky-600" title="People" value={list.length} />
            <Stat icon={ShieldCheck} tint="bg-violet-100 text-violet-600" title="Owners" value={list.filter((m) => m.role === 'owner').length} delay={0.08} />
            <Stat icon={UserRound} tint="bg-emerald-100 text-emerald-600" title="Your role" value={org.role === 'owner' ? 'Owner' : 'Member'} delay={0.12} />
          </div>
          <Card title={`Team at ${org.name}`} icon={Users} delay={0.1}>
            {members && !members.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(members.code)}</p>}
            <ul className="divide-y divide-slate-100">
              {list.map((m, i) => (
                <li key={i} className="flex flex-wrap items-center gap-3 py-3.5">
                  <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-sky-500 text-sm font-bold text-white">{(m.name || m.email || 'T').slice(0, 2).toUpperCase()}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{m.name || 'Team member'}{m.is_me ? ' (you)' : ''}</span><span className="block truncate text-xs text-slate-500">{[m.email, `joined ${dateOnly(m.joined)}`].filter(Boolean).join(' · ')}</span></span>
                  <Pill tone={m.role === 'owner' ? 'info' : 'off'}>{m.role === 'owner' ? 'Owner' : 'Member'}</Pill>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500">To add or remove a team member, contact your account manager.</p>
          </Card>
        </>
      )}
    </div>
  );
}
