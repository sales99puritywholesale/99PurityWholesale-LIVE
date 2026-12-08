import type { Metadata } from 'next';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations } from '@/lib/portal/commerce/server';
import { profileGet } from '@/lib/portal/admin-ops/server';
import { notificationPrefsGet } from '@/lib/portal/aftersales/server';
import { CATEGORY_LABELS } from '@/lib/portal/aftersales/model';
import { messageFor } from '@/lib/portal/commerce/messages';
import Link from 'next/link';
import { Bell, Building2, UserRound, Users } from 'lucide-react';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { Card, Field, Header, Pill, QUIET, PRIMARY, Text } from '@/components/portal/client/kit';
import { setNotificationPrefAction, updateProfileAction } from './actions';

export const metadata: Metadata = { title: portalCopy.client.modules.account.title };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/account');
  const t = portalCopy.client.modules.account;
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  const [profile, prefs] = await Promise.all([profileGet(), notificationPrefsGet()]);
  return (
    <div className="space-y-5">
      <Header title={t.title} description={t.description} actions={<Link href="/client/team" className={QUIET}><Users aria-hidden="true" className="h-4 w-4" />Team members</Link>} />
      <Flash sp={searchParams} stepUpNext="/client" />
      {org && (
        <Card title="Organization" icon={Building2} delay={0.04}>
          <div className="flex flex-wrap items-center gap-3"><p className="font-portal-heading text-2xl font-extrabold text-slate-900">{org.name}</p><Pill tone={org.role === 'owner' ? 'info' : 'off'}>{org.role === 'owner' ? 'You are an owner' : 'You are a member'}</Pill></div>
        </Card>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card title="Your profile" icon={UserRound}>
          {!profile.ok ? <p role="alert" className="text-sm text-rose-600">{messageFor(profile.code)}</p> : (
            <form action={updateProfileAction} className="grid gap-4 sm:grid-cols-2">
              {org && <input type="hidden" name="org" value={org.id} />}
              <Field label="E-mail (sign-in address)" wide><Text value={profile.data.email ?? ''} readOnly aria-readonly="true" /></Field>
              <Field label="Full name"><Text name="fullName" maxLength={200} defaultValue={profile.data.full_name ?? ''} autoComplete="name" /></Field>
              <Field label="Phone (optional)"><Text name="phone" maxLength={40} defaultValue={profile.data.phone ?? ''} autoComplete="tel" /></Field>
              <div className="sm:col-span-2"><button type="submit" className={PRIMARY}>Save profile</button></div>
            </form>
          )}
          <p className="mt-3 text-xs text-slate-500">To change your e-mail address or password, contact your account manager.</p>
        </Card>
        <Card title="E-mail notifications" icon={Bell} delay={0.1}>
          <p className="mb-2 text-xs text-slate-500">Invoice and payment e-mails are always sent to organization owners. You can switch the other messages off or on.</p>
          {!prefs.ok && <p role="alert" className="text-sm text-rose-600">{messageFor(prefs.code)}</p>}
          {prefs.ok && (
            <ul className="divide-y divide-slate-100 text-sm">
              {prefs.data.preferences.map((p) => (
                <li key={p.category} className="flex items-center justify-between gap-3 py-3">
                  <span className="font-medium text-slate-800">{CATEGORY_LABELS[p.category]}</span>
                  <form action={setNotificationPrefAction}>
                    {org && <input type="hidden" name="org" value={org.id} />}
                    <input type="hidden" name="category" value={p.category} />
                    <input type="hidden" name="enabled" value={p.enabled ? 'false' : 'true'} />
                    <button type="submit" role="switch" aria-checked={p.enabled} aria-label={`${CATEGORY_LABELS[p.category]}: ${p.enabled ? 'on, turn off' : 'off, turn on'}`} className={`relative h-6 w-11 rounded-full transition-colors ${p.enabled ? 'bg-cyan-600' : 'bg-slate-300'}`}>
                      <span aria-hidden="true" className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p.enabled ? 'left-[22px]' : 'left-0.5'}`} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
