import type { ReactNode } from 'react';
import { requireUser } from '@/lib/portal/auth';
import { CLIENT_NAV } from '@/lib/portal/nav';
import { isDemoMode } from '@/lib/portal/demo/config';
import { myApplicationGet } from '@/lib/portal/applications/server';
import { ClientShell } from '@/components/portal/client/client-shell';
import { cartGet, getMyOrganizations } from '@/lib/portal/commerce/server';
import { OpenAccount } from '@/components/portal/client/open-account';
import { myPhone } from '@/lib/portal/profile-phone';

/**
 * Customer area. A person with no customer account yet (a new sign-up) sees the one-step "Start ordering" screen instead of the pages. If the database cannot be asked,
 * the normal pages are shown (each page and database function still checks membership itself).
 */
export default async function ClientLayout({ children }: { children: ReactNode }) {
  const user = await requireUser('/client');
  let gate: Awaited<ReturnType<typeof myApplicationGet>> | null = null;
  if (!isDemoMode()) gate = await myApplicationGet();
  const needsApplication = gate?.ok === true && !gate.data.is_member && !gate.data.is_staff;
  // the number typed at sign-up is filled in for them
  const typed = needsApplication ? await myPhone(user.id) : null;
  const org = needsApplication ? undefined : (await getMyOrganizations())[0];
  const cart = org ? await cartGet(org.id) : null;
  const units = cart?.ok ? cart.data.lines.reduce((n, l) => n + l.quantity, 0) : null;
  return (
    <ClientShell cart={units} items={needsApplication ? [] : CLIENT_NAV} email={user.email} name={org?.name} role={org ? (org.role === 'owner' ? 'Owner' : 'Member') : undefined}>
      {needsApplication ? <OpenAccount name={user.email?.split('@')[0] ?? ''} {...(typed ? { phone: typed } : {})} /> : children}
    </ClientShell>
  );
}
