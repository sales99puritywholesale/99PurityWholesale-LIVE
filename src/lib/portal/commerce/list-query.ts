/** The filters of the customer's invoices and orders lists, as they appear in the address bar. */
export type ListQuery = { tab: string; q: string; from: string; to: string; page: number };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = (v: string) => (DAY.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v) ? v : '');

/** Anything unexpected becomes the default, so a hand-edited address cannot break the page. */
export function listQuery(get: (key: string) => string | undefined, tabs: readonly string[]): ListQuery {
  const tab = get('tab') ?? '';
  const page = Number(get('page'));
  return { tab: tabs.includes(tab) ? tab : 'all', q: (get('q') ?? '').slice(0, 60), from: day(get('from') ?? ''), to: day(get('to') ?? ''), page: Number.isInteger(page) && page > 0 && page <= 100000 ? page : 1 };
}

export function listHref(path: string, organizationId: string, query: ListQuery): string {
  const p = new URLSearchParams({ org: organizationId });
  for (const [k, v] of Object.entries(query)) if (v && v !== 'all' && !(k === 'page' && v === 1)) p.set(k, String(v));
  return `${path}?${p.toString()}`;
}

export const INVOICE_TABS = ['all', 'unpaid', 'overdue', 'paid'] as const;
export const ORDER_TABS = ['all', 'placed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
