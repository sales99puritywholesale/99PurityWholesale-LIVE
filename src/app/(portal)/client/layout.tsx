import type { ReactNode } from 'react';
import { requireUser } from '@/lib/portal/auth';
import { CLIENT_NAV } from '@/lib/portal/nav';
import { isDemoMode } from '@/lib/portal/demo/config';
import { myApplicationGet } from '@/lib/portal/applications/server';
import { PortalShell } from '@/components/portal/portal-shell';
import { ApplicationGate } from '@/components/portal/application-gate';

/**
 * Customer area. Any signed-in user reaches this layout. A person who belongs to no organization and is not staff (a new self-service sign-up) is shown the wholesale
 * application form or its status INSTEAD of the portal pages; once staff approve the application they become an owner and see the full portal. If the database cannot be
 * asked, the normal pages are shown (each page and database function still checks membership itself, so nothing is exposed by falling through).
 */
export default async function ClientLayout({ children }: { children: ReactNode }) {
  const user = await requireUser('/client');
  let gate: Awaited<ReturnType<typeof myApplicationGet>> | null = null;
  if (!isDemoMode()) gate = await myApplicationGet();
  const needsApplication = gate?.ok === true && !gate.data.is_member && !gate.data.is_staff;
  return (
    <PortalShell area="client" items={needsApplication ? [] : CLIENT_NAV} email={user.email}>
      {needsApplication && gate?.ok ? <ApplicationGate application={gate.data.application} /> : children}
    </PortalShell>
  );
}
