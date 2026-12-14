import type { ReactNode } from 'react';
import { requireUser } from '@/lib/portal/auth';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateAdminAccess } from '@/lib/portal/permissions/evaluate';
import { filterAdminNav } from '@/lib/portal/permissions/admin-nav';
import { ADMIN_NAV } from '@/lib/portal/nav';
import { AdminShell } from '@/components/portal/admin/admin-shell';
import { PortalAccessDenied } from '@/components/portal/portal-access-denied';

/**
 * Admin area (P3). The edge only requires a session; HERE the staff context is read from the database with the user's own session
 * (public.rpc_my_staff_context): an active staff member with a role is required to see the shell, and the navigation shows only what the
 * staff member's capabilities allow (cosmetic). Layouts do not protect child pages, so every admin page re-checks (requireStaffCapability / requireAdminAccess),
 * and every RPC re-checks in the database.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser('/hq-x7k4');
  const ctx = await getStaffAccessContext();
  if (!evaluateAdminAccess(ctx).allowed) return <PortalAccessDenied />;
  return (
    <AdminShell items={filterAdminNav(ctx, ADMIN_NAV)} email={user.email}>
      {children}
    </AdminShell>
  );
}
