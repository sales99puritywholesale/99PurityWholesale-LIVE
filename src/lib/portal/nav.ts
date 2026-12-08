import { portalCopy, type AdminModuleKey, type ClientModuleKey } from './copy';

export type PortalNavItem = { key: string; label: string; href: string; group?: string };

const c = portalCopy.client.modules;
const a = portalCopy.admin.modules;

/**
 * Customer navigation, in three groups (the dashboard stands above them). Slugs follow docs/ARCHITECTURE.md section 5 (/client/purchases for invoices, /client/stock for inventory).
 * Hiding a link is cosmetic; every page re-checks access on the server.
 */
export const CLIENT_NAV: readonly (PortalNavItem & { key: 'overview' | ClientModuleKey })[] = [
  { key: 'overview', label: 'Dashboard', href: '/client' },
  { key: 'shop', label: 'Shop Products', href: '/client/shop', group: 'Main' },
  { key: 'orders', label: c.orders.title, href: '/client/orders', group: 'Main' },
  { key: 'invoices', label: 'Invoices & Payments', href: '/client/purchases', group: 'Main' },
  { key: 'inventory', label: c.inventory.title, href: '/client/stock', group: 'Main' },
  { key: 'account', label: 'My Organization', href: '/client/account', group: 'Organization' },
  { key: 'team', label: c.team.title, href: '/client/team', group: 'Organization' },
  { key: 'commissions', label: 'Commissions & Referrals', href: '/client/commissions', group: 'Organization' },
  { key: 'certificates', label: c.certificates.title, href: '/client/certificates', group: 'Tools' },
  { key: 'fulfillment', label: c.fulfillment.title, href: '/client/fulfillment/setup', group: 'Tools' },
  { key: 'apiKeys', label: c.apiKeys.title, href: '/client/api-keys', group: 'Tools' },
  { key: 'apiDocs', label: c.apiDocs.title, href: '/client/docs', group: 'Tools' },
] as const;

/**
 * Admin navigation. PROPOSED modules (not observed in any USW screenshot); see docs/ADMIN-PORTAL-SPECIFICATION.md.
 * In P1 every admin route is denied to everyone.
 */
export const ADMIN_NAV: readonly (PortalNavItem & { key: AdminModuleKey })[] = [
  { key: 'overview', label: a.overview.title, href: '/hq-x7k4' },
  { key: 'applications', label: a.applications.title, href: '/hq-x7k4/applications' },
  { key: 'organizations', label: a.organizations.title, href: '/hq-x7k4/organizations' },
  { key: 'customers', label: a.customers.title, href: '/hq-x7k4/customers' },
  { key: 'products', label: a.products.title, href: '/hq-x7k4/products' },
  { key: 'pricing', label: a.pricing.title, href: '/hq-x7k4/pricing' },
  { key: 'orders', label: a.orders.title, href: '/hq-x7k4/orders' },
  { key: 'invoices', label: a.invoices.title, href: '/hq-x7k4/invoices' },
  { key: 'fulfillment', label: a.fulfillment.title, href: '/hq-x7k4/fulfillment' },
  { key: 'inventory', label: a.inventory.title, href: '/hq-x7k4/inventory' },
  { key: 'integrations', label: a.integrations.title, href: '/hq-x7k4/integrations' },
  { key: 'commissions', label: a.commissions.title, href: '/hq-x7k4/commissions' },
  { key: 'notifications', label: a.notifications.title, href: '/hq-x7k4/notifications' },
  { key: 'reports', label: a.reports.title, href: '/hq-x7k4/reports' },
  { key: 'settings', label: a.settings.title, href: '/hq-x7k4/settings' },
  { key: 'staff', label: a.staff.title, href: '/hq-x7k4/staff' },
  { key: 'audit', label: a.audit.title, href: '/hq-x7k4/audit' },
] as const;

/** Exact match for the root item of an area, prefix match for the rest. */
export function isNavActive(itemHref: string, pathname: string, areaRoot: '/client' | '/hq-x7k4'): boolean {
  if (itemHref === areaRoot) return pathname === areaRoot;
  return pathname === itemHref || pathname.startsWith(`${itemHref}/`);
}
