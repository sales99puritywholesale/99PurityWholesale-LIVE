import { ChevronDown, Globe } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PortalNavItem } from '@/lib/portal/nav';
import { buildAdminNavTree, type AdminNavNode } from '@/lib/portal/admin-nav-groups';
import { signOutAction } from '@/app/(portal)/auth/actions';
import { isDemoMode } from '@/lib/portal/demo/config';
import { PortalMobileNav } from '../portal-mobile-nav';
import { PortalNotifications } from '../portal-notifications';
import { PortalSearch } from '../portal-search';
import { AdminSidebar, type SidebarBrand } from './admin-sidebar';

type Props = {
  items: readonly PortalNavItem[]; email: string | null; children: ReactNode;
  /** The customer portal wears the same frame with its own menu, name and wording. */
  tree?: readonly AdminNavNode[]; brand?: SidebarBrand; name?: string | undefined; role?: string | undefined; actions?: ReactNode;
};

/** Admin frame: light sidebar with the brand mark, rounded search, bell, and a "Super Admin" account chip. Same access rules as before; only the look changed. */
export function AdminShell({ items, email, children, tree = buildAdminNavTree(items), brand, name, role, actions }: Props) {
  const who = name ?? email ?? 'Administrator';
  const initial = who.slice(0, 1).toUpperCase();
  return (
    <div className="flex min-h-screen bg-[#f6f8fc]">
      <a href="#portal-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm">Skip to content</a>
      <AdminSidebar tree={tree} {...(brand ? { brand } : {})} />
      <div className="flex min-w-0 flex-1 flex-col">
        {isDemoMode() && <div role="note" className="bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-800">Demo mode: sample data saved on this computer.</div>}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/60 bg-[#f6f8fc]/85 px-4 py-3 backdrop-blur sm:px-8">
          <PortalMobileNav items={items} area={brand?.root === '/client' ? 'client' : 'admin'} />
          <div className="min-w-0 flex-1"><PortalSearch items={items} /></div>
          <div className="flex items-center gap-2 sm:gap-4">
            {/* a plain link: the website lives outside the portal and loads its own styles */}
            <a href="/" title="Back to website" aria-label="Back to website" className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-white hover:text-cyan-700 hover:shadow-sm xl:px-3.5">
              <Globe aria-hidden="true" className="h-5 w-5" /><span className="hidden xl:inline">Back to website</span>
            </a>
            {actions}
            <PortalNotifications />
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-2 py-1.5 transition-colors hover:bg-white [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-sky-400 text-sm font-bold text-white">{initial}</span>
                <span className="hidden text-left sm:block"><span className="block max-w-[12rem] truncate text-sm font-semibold text-slate-900">{who}</span><span className="block text-xs text-slate-500">{role ?? 'Super Admin'}</span></span>
                <ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                <form action={signOutAction}><button type="submit" className="w-full rounded-xl px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100">Sign out</button></form>
              </div>
            </details>
          </div>
        </header>
        <main id="portal-content" tabIndex={-1} className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
