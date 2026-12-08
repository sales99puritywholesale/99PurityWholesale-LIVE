import type { PortalNavItem } from './nav';

/** Sidebar layout of the admin area: leaves link straight to a page, groups fold several existing pages under one heading. Keys are the ADMIN_NAV keys, so the per-item capability filter still decides what is visible. */
export type AdminNavNode = { readonly key: string; readonly label: string; readonly href?: string; readonly children?: readonly PortalNavItem[] };

const LAYOUT: readonly { key: string; label?: string; children?: readonly string[] }[] = [
  { key: 'overview' }, { key: 'orders' }, { key: 'fulfillment' },
  { key: 'finance', label: 'Finance', children: ['invoices', 'commissions', 'reports'] },
  { key: 'organizations' }, { key: 'applications' }, { key: 'inventory' },
  { key: 'integrations-group', label: 'Integrations', children: ['integrations', 'notifications'] },
  { key: 'operations', label: 'Operations', children: ['products', 'pricing', 'customers', 'staff', 'audit'] },
  { key: 'settings' },
];

/** Builds the tree from the already filtered flat list; an empty group disappears, and a group with one visible child still shows as a group. */
export function buildAdminNavTree(items: readonly PortalNavItem[]): AdminNavNode[] {
  const byKey = new Map(items.map((i) => [i.key, i]));
  const out: AdminNavNode[] = [];
  for (const node of LAYOUT) {
    if (node.children) {
      const children = node.children.map((k) => byKey.get(k)).filter((x): x is PortalNavItem => !!x);
      if (children.length) out.push({ key: node.key, label: node.label ?? node.key, children });
    } else {
      const item = byKey.get(node.key);
      if (item) out.push({ key: item.key, label: item.label, href: item.href });
    }
  }
  return out;
}
