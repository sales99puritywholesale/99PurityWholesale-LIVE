import type { ReactNode } from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import type { PortalNavItem } from '@/lib/portal/nav';
import type { AdminNavNode } from '@/lib/portal/admin-nav-groups';
import { AdminShell } from '../admin/admin-shell';
import type { SidebarBrand } from '../admin/admin-sidebar';

const BRAND: SidebarBrand = { root: '/client', subtitle: 'Customer Portal', cardTitle: 'Need Help?', cardText: 'Contact our support team about your account or an order.', store: 'client-sidebar-collapsed' };

/** Main pages link straight from the sidebar; "Organization" and "Tools" fold their pages away, as the admin's groups do. */
function tree(items: readonly PortalNavItem[]): AdminNavNode[] {
  const direct: AdminNavNode[] = items.filter((i) => !i.group || i.group === 'Main').map((i) => ({ key: i.key, label: i.label, href: i.href }));
  const group = (name: string, key: string): AdminNavNode[] => {
    const children = items.filter((i) => i.group === name);
    return children.length ? [{ key, label: name, children }] : [];
  };
  return [...direct, ...group('Organization', 'organizations'), ...group('Tools', 'operations')];
}

/** The cart, with how many units are in it. */
function CartButton({ count }: { count: number }) {
  return (
    <Link href="/client/cart" prefetch={false} aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`} title="Cart" className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-all hover:bg-white hover:text-cyan-700 hover:shadow-sm">
      <ShoppingCart aria-hidden="true" className="h-5 w-5" />
      {count > 0 && <span key={count} aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 animate-[portal-fade_300ms_ease-out] items-center justify-center rounded-full bg-cyan-600 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-[#f6f8fc]">{count > 99 ? '99+' : count}</span>}
    </Link>
  );
}

/** The customer portal in the same frame as the admin portal. */
export function ClientShell({ items, email, name, role, cart = null, children }: { items: readonly PortalNavItem[]; email: string | null; name?: string | undefined; role?: string | undefined; cart?: number | null; children: ReactNode }) {
  return <AdminShell actions={cart === null ? null : <CartButton count={cart} />} items={items} tree={tree(items)} brand={BRAND} email={email} name={name} role={role ?? 'Customer'}>{children}</AdminShell>;
}
