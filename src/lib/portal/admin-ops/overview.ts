import 'server-only';
import { adminApplicationsList, adminDashboardRange } from './server';
import { adminInvoicesList, adminPaymentsList } from '../billing/server';

/** Date range of the overview, as whole UTC days (inclusive). */
export type OverviewRange = { from: string; to: string; days: number };
export type OverviewPoint = { day: string; invoiced_cents: number; collected_cents: number };
export type Overview = {
  series: OverviewPoint[] | null;
  invoicedCents: number; invoicedCount: number; collectedCents: number;
  approved: number; rejected: number; decided: number; sampleLimited: boolean;
};

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const isDay = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Reads ?from=&to= (YYYY-MM-DD). Anything invalid, in the future or longer than a year falls back to the last 30 days. */
export function parseRange(sp: Record<string, string | string[] | undefined>, now = new Date()): OverviewRange {
  const today = iso(now);
  const f = first(sp.from), t = first(sp.to);
  let to = isDay(t) && t <= today ? t : today;
  let from = isDay(f) ? f : iso(new Date(Date.parse(`${to}T00:00:00Z`) - 29 * DAY));
  if (from > to) [from, to] = [to, from];
  const days = Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY) + 1;
  if (days > 366) { from = iso(new Date(Date.parse(`${to}T00:00:00Z`) - 365 * DAY)); return { from, to, days: 366 }; }
  return { from, to, days };
}

const dayOf = (s: string) => s.slice(0, 10);

/** Fallback used until the database range function is installed: builds the figures from the most recent 200 invoices and payments. `sampleLimited` says when a list was full. */
async function buildFromLists(range: OverviewRange, opts: { finance: boolean; applications: boolean }): Promise<Overview> {
  const [inv, pay, apps] = await Promise.all([
    opts.finance ? adminInvoicesList(null) : null,
    opts.finance ? adminPaymentsList(null) : null,
    opts.applications ? adminApplicationsList(null) : null,
  ]);
  const inRange = (d: string) => dayOf(d) >= range.from && dayOf(d) <= range.to;
  const invoices = inv?.ok ? inv.data.invoices : null;
  const payments = pay?.ok ? pay.data.payments : null;
  let series: OverviewPoint[] | null = null;
  let invoicedCents = 0, invoicedCount = 0, collectedCents = 0;
  if (invoices && payments) {
    const byDay = new Map<string, OverviewPoint>();
    for (let i = 0; i < range.days; i++) { const day = iso(new Date(Date.parse(`${range.from}T00:00:00Z`) + i * DAY)); byDay.set(day, { day, invoiced_cents: 0, collected_cents: 0 }); }
    for (const i of invoices) if (i.status !== 'void' && inRange(i.issued_at)) { const p = byDay.get(dayOf(i.issued_at)); if (p) { p.invoiced_cents += i.total_cents; invoicedCents += i.total_cents; invoicedCount++; } }
    for (const p of payments) if (p.status === 'confirmed' && inRange(p.sent_on ?? p.created_at)) { const pt = byDay.get(dayOf(p.sent_on ?? p.created_at)); const c = p.confirmed_cents ?? 0; if (pt) { pt.collected_cents += c; collectedCents += c; } }
    series = [...byDay.values()];
  }
  const list = apps?.ok ? apps.data.applications : [];
  const decided = list.filter((a) => a.status !== 'new' && a.reviewed_at && inRange(a.reviewed_at));
  return {
    series, invoicedCents, invoicedCount, collectedCents,
    approved: decided.filter((a) => a.status === 'approved').length, rejected: decided.filter((a) => a.status === 'rejected').length, decided: decided.length,
    sampleLimited: (invoices?.length ?? 0) >= 200 || (payments?.length ?? 0) >= 200,
  };
}

/** Exact figures for the range, summed in the database (rpc_admin_dashboard_range). If that function is not installed or fails, falls back to the list based estimate. */
export async function buildOverview(range: OverviewRange, opts: { finance: boolean; applications: boolean }): Promise<Overview> {
  const r = await adminDashboardRange(range.from, range.to);
  if (!r.ok) return buildFromLists(range, opts);
  const series = r.data.series;
  const approved = r.data.applications?.approved ?? 0, rejected = r.data.applications?.rejected ?? 0;
  return {
    series,
    invoicedCents: series?.reduce((a, p) => a + p.invoiced_cents, 0) ?? 0,
    invoicedCount: r.data.invoiced_count,
    collectedCents: series?.reduce((a, p) => a + p.collected_cents, 0) ?? 0,
    approved, rejected, decided: approved + rejected, sampleLimited: false,
  };
}
