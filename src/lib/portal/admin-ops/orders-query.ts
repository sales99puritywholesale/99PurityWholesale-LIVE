import type { BoardOrderRow, OrdersFilter } from './server';

/** Filters of the Orders screen, kept in the address (?tab=&q=&org=&status=&ful=&sort=&page=) so a filtered list can be shared and the back button works. */
export const GROUP_IDS = ['all', 'placed', 'processing', 'delivered', 'cancelled'] as const;
export const STATUS_IDS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export const FUL_IDS = ['all', 'live', 'setup', 'none'] as const;
export const SORT_IDS = ['newest', 'oldest', 'high', 'low'] as const;
export const ORDERS_PAGE_SIZE = 10;
export const EXPORT_LIMIT = 5000;

export type OrdersQuery = { group: string; status: string; org: string; ful: string; q: string; sort: string; page: number };
export const DEFAULT_FILTER: OrdersQuery = { group: 'all', status: '', org: '', ful: 'all', q: '', sort: 'newest', page: 1 };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const oneOf = <T extends string>(v: string, list: readonly T[], d: T): T => ((list as readonly string[]).includes(v) ? (v as T) : d);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reads the filters from the address. Anything unknown falls back to the default, so a hand-edited link can never reach the database as-is. */
export function parseOrdersQuery(sp: Record<string, string | string[] | undefined>): OrdersQuery {
  const page = Number.parseInt(first(sp.page), 10);
  return {
    group: oneOf(first(sp.tab), GROUP_IDS, 'all'),
    status: oneOf(first(sp.status), STATUS_IDS, '' as never),
    org: UUID.test(first(sp.org)) ? first(sp.org) : '',
    ful: oneOf(first(sp.ful), FUL_IDS, 'all'),
    q: first(sp.q).trim().slice(0, 100),
    sort: oneOf(first(sp.sort), SORT_IDS, 'newest'),
    page: Number.isFinite(page) && page >= 1 && page <= 100000 ? page : 1,
  };
}

const IN_PROCESSING = ['confirmed', 'processing', 'shipped'];
/** Same rules as the database function (used only by the fallback and by tests). */
export function matchesFilter(o: BoardOrderRow, f: OrdersQuery): boolean {
  const g = f.group;
  if (!(g === 'all' || (g === 'placed' && o.status === 'placed') || (g === 'processing' && IN_PROCESSING.includes(o.status)) || (g === 'delivered' && o.status === 'delivered') || (g === 'cancelled' && o.status === 'cancelled'))) return false;
  if (f.status && o.status !== f.status) return false;
  if (f.org && o.organization_id !== f.org) return false;
  if (f.ful === 'live' && o.fulfillment !== 'live') return false;
  if (f.ful === 'setup' && o.fulfillment !== 'in_progress') return false;
  if (f.ful === 'none' && o.fulfillment !== null) return false;
  const n = f.q.toLowerCase();
  return !n || o.order_number.toLowerCase().includes(n) || o.organization_name.toLowerCase().includes(n) || o.organization_code.toLowerCase().includes(n);
}

export const toFilter = (q: OrdersQuery, size = ORDERS_PAGE_SIZE): OrdersFilter => ({ ...q, size });
