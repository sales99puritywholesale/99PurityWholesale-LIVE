import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ClipboardList, FileText, History, Layers, PackageOpen, Receipt, ShoppingCart, Trash2, Truck, UserPlus, Users, Wallet, Package, Hourglass, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminAuditList, adminOrgDetail } from '@/lib/portal/admin-ops/server';
import { ORG_STATUSES, ORG_STATUS_HINTS, ORG_STATUS_LABELS, termsLabel } from '@/lib/portal/admin-ops/model';
import { uuid } from '@/lib/portal/admin-ops/schemas';
import { adminInvoicesList } from '@/lib/portal/billing/server';
import { INVOICE_STATUS_LABELS, formatCents } from '@/lib/portal/billing/invoices';
import { adminOrdersList } from '@/lib/portal/commerce/server';
import { formatUsd } from '@/lib/portal/commerce/pricing';
import { STATUS_LABELS as ORDER_LABELS, isOrderStatus } from '@/lib/portal/commerce/orders';
import { Flash, one, type Sp } from '@/components/portal/commerce-ui';
import { initials, tone } from '@/components/portal/admin/avatar';
import { DialogButton } from '@/components/portal/admin/dialog-button';
import { OrgDetailTabs, type OrgTab } from '@/components/portal/admin/org-detail-tabs';
import { Reveal } from '@/components/portal/admin/motion';
import { memberAddAction, memberSetAction, setOrgStatusAction, setOrgTermsAction } from '../../ops-actions';
import { Select } from '@/components/portal/ui/select';

export const metadata: Metadata = { title: 'Organization' };

const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const primary = 'w-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,182,212,0.40)]';
const PILL = { active: 'bg-emerald-100 text-emerald-700', suspended: 'bg-amber-100 text-amber-700', closed: 'bg-slate-200 text-slate-600' } as const;
const label = 'block text-xs font-semibold text-slate-600';
const ago = (iso: string) => iso.slice(0, 10);

const Tile = ({ icon, bg, name, value, hint }: { icon: ReactNode; bg: string; name: string; value: ReactNode; hint: string }) => (
  <div className="rounded-xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(16,24,40,0.08)]">
    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>{icon}</span>
    <p className="mt-3 text-sm text-slate-600">{name}</p>
    <p className="mt-0.5 font-portal-heading text-2xl font-extrabold text-slate-900">{value}</p>
    <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
  </div>
);

const Empty = ({ children }: { children: ReactNode }) => <p className="px-2 py-10 text-center text-sm text-slate-500">{children}</p>;

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  const path = `/hq-x7k4/organizations/${params.id}`;
  await requireStaffCapability(path, 'org.read');
  if (!uuid.safeParse(params.id).success) notFound();
  const res = await adminOrgDetail(params.id);
  if (!res.ok) notFound();
  const d = res.data;
  const o = d.organization;
  const ctx = await getStaffAccessContext();
  const canManage = evaluateCapability(ctx, 'org.manage').allowed;
  const canMembers = evaluateCapability(ctx, 'members.manage').allowed;
  const canAudit = evaluateCapability(ctx, 'audit.read').allowed;
  const canFinance = d.invoices !== null;
  const hidden = <input type="hidden" name="organizationId" value={o.id} />;
  const active = d.members.filter((m) => m.status === 'active');

  const [ordersRes, invoicesRes, auditRes] = await Promise.all([
    adminOrdersList(null),
    canFinance ? adminInvoicesList(null) : null,
    canAudit ? adminAuditList(null, o.id) : null,
  ]);
  const orders = ordersRes.ok ? ordersRes.data.orders.filter((x) => x.organization_id === o.id) : [];
  const invoices = invoicesRes?.ok ? invoicesRes.data.invoices.filter((x) => x.organization_id === o.id) : [];
  const events = auditRes?.ok ? auditRes.data.events : [];

  const statusForm = (
    <form action={setOrgStatusAction} className="space-y-3">
      {hidden}
      <label className={label}>Change status to
        <Select name="status" className={`${input} mt-1.5 font-normal`} defaultValue={o.status === 'active' ? 'suspended' : 'active'}>
          {ORG_STATUSES.filter((s) => s !== o.status).map((s) => <option key={s} value={s}>{ORG_STATUS_LABELS[s]}</option>)}
        </Select>
      </label>
      <label className={label}>Reason <span className="font-normal text-rose-500">(required, kept in the audit log)</span><input name="reason" required maxLength={300} placeholder="Enter a reason" className={`${input} mt-1.5 font-normal`} /></label>
      <button type="submit" className={primary}>Change Status</button>
    </form>
  );

  const members = (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-portal-heading text-lg font-bold text-slate-900">Members <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">{active.length} active</span></h2>
        {canMembers && (
          <DialogButton label="Add by E-mail" icon={<UserPlus aria-hidden="true" className="h-4 w-4" />} title="Add a member" description="The person needs a confirmed account and must not be staff." className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow">
            <form action={memberAddAction} className="space-y-3">
              {hidden}
              <label className={label}>E-mail<input name="email" type="email" required maxLength={254} placeholder="name@company.com" className={`${input} mt-1.5 font-normal`} /></label>
              <label className={label}>Role<Select name="role" defaultValue="member" className={`${input} mt-1.5 font-normal`}><option value="member">Member</option><option value="owner">Owner</option></Select></label>
              <button type="submit" className={primary}>Add member</button>
            </form>
          </DialogButton>
        )}
      </div>
      {!d.can_see_people && <p className="mt-2 text-xs text-slate-500">Names and e-mail addresses are hidden for your role.</p>}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead><tr className="border-b border-slate-100 text-slate-500"><th scope="col" className="py-2.5 pr-3 font-semibold">Member</th><th scope="col" className="px-3 py-2.5 font-semibold">Role</th><th scope="col" className="px-3 py-2.5 font-semibold">Joined</th>{canMembers && <th scope="col" className="py-2.5 pl-3 text-right font-semibold">Actions</th>}</tr></thead>
          <tbody>
            {d.members.map((m) => {
              const who = m.email ?? `User ${m.user_id.slice(0, 8)}`;
              return (
                <tr key={m.user_id} className="border-b border-slate-50 last:border-0">
                  <td className="py-3 pr-3"><div className="flex items-center gap-3"><span aria-hidden="true" className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${tone(who)}`}>{initials(m.name ?? who)}</span><span className="text-slate-900">{who}{m.name ? <span className="text-slate-500"> ({m.name})</span> : null}</span></div></td>
                  <td className="px-3 py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${m.status === 'removed' ? 'bg-rose-100 text-rose-700' : m.role === 'owner' ? 'bg-violet-100 text-violet-700' : 'bg-slate-100 text-slate-700'}`}>{m.status === 'removed' ? 'Removed' : m.role === 'owner' ? 'Owner' : 'Member'}</span></td>
                  <td className="px-3 py-3 text-slate-700">{ago(m.joined)}</td>
                  {canMembers && (
                    <td className="py-3 pl-3">
                      {m.status === 'active' && (
                        <div className="flex items-center justify-end gap-2">
                          <form action={memberSetAction}>{hidden}<input type="hidden" name="userId" value={m.user_id} /><input type="hidden" name="action" value="set_role" /><input type="hidden" name="role" value={m.role === 'owner' ? 'member' : 'owner'} /><button type="submit" className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-all hover:border-cyan-300 hover:text-cyan-700">Make {m.role === 'owner' ? 'Member' : 'Owner'}</button></form>
                          <form action={memberSetAction}>{hidden}<input type="hidden" name="userId" value={m.user_id} /><input type="hidden" name="action" value="remove" /><button type="submit" aria-label={`Remove ${who}`} title="Remove from organization" className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-100 bg-rose-50 text-rose-600 transition-colors hover:bg-rose-100"><Trash2 aria-hidden="true" className="h-3.5 w-3.5" /></button></form>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {d.members.length === 0 && <Empty>No members yet.</Empty>}
      </div>
    </section>
  );

  const overview = (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-5">
        <section className={card}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Summary</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Tile icon={<ShoppingCart aria-hidden="true" className="h-[18px] w-[18px] text-sky-600" />} bg="bg-sky-100" name="Orders" value={d.orders.count} hint={d.orders.last_at ? `Last: ${ago(d.orders.last_at)}` : 'No orders yet'} />
            <Tile icon={<Package aria-hidden="true" className="h-[18px] w-[18px] text-emerald-600" />} bg="bg-emerald-100" name="Open Fulfillment" value={d.fulfillment_open} hint="Open fulfillment orders" />
            <Tile icon={<Truck aria-hidden="true" className="h-[18px] w-[18px] text-orange-500" />} bg="bg-orange-100" name="Fulfillment Setup" value={<span className="text-base">{d.onboarding ? (d.onboarding.status === 'live' ? 'Live' : 'In setup') : 'Not started'}</span>} hint={d.onboarding ? `${d.onboarding.approved} of 9 steps approved` : 'No setup yet'} />
            {d.invoices && <Tile icon={<Receipt aria-hidden="true" className="h-[18px] w-[18px] text-violet-600" />} bg="bg-violet-100" name="Outstanding" value={formatCents(d.invoices.outstanding_cents)} hint={`on ${d.invoices.open_count} invoice${d.invoices.open_count === 1 ? '' : 's'}`} />}
          </div>
        </section>
        {members}
      </div>
      <div className="space-y-5">
        <section className={card}>
          <div className="flex items-center justify-between"><h2 className="font-portal-heading text-lg font-bold text-slate-900">Organization Status</h2><span className={`rounded-full px-3 py-1 text-xs font-semibold ${PILL[o.status]}`}>{ORG_STATUS_LABELS[o.status]}</span></div>
          <ul className="mt-3 space-y-1.5 text-[13px] leading-snug text-slate-600">{ORG_STATUSES.map((s) => <li key={s}><strong className="font-semibold text-slate-800">{ORG_STATUS_LABELS[s]}:</strong> {ORG_STATUS_HINTS[s]}</li>)}</ul>
          {canManage && <div className="mt-4 border-t border-slate-100 pt-4">{statusForm}</div>}
        </section>
        {canManage && (
          <section className={card}>
            <div className="flex items-center justify-between"><h2 className="font-portal-heading text-lg font-bold text-slate-900">Payment Terms</h2><span className="text-xs text-slate-500">{termsLabel(o.payment_terms)}</span></div>
            <p className="mt-1 text-[13px] text-slate-500">Applies to invoices issued from now on; existing invoices keep their terms.</p>
            <form action={setOrgTermsAction} className="mt-3 space-y-3">
              {hidden}
              <label className={label}>Terms
                <Select name="terms" className={`${input} mt-1.5 font-normal`} defaultValue={o.payment_terms === 'prepay' ? 'prepay' : 'custom'}><option value="prepay">Prepay (due on receipt)</option><option value="custom">Net days (below)</option></Select>
              </label>
              <label className={label}>Days (for net terms)<input name="days" inputMode="numeric" maxLength={3} defaultValue={o.payment_terms.replace(/[^0-9]/g, '') || '30'} className={`${input} mt-1.5 font-normal`} /></label>
              <button type="submit" className={primary}>Save Terms</button>
            </form>
          </section>
        )}
      </div>
    </div>
  );

  const ordersPanel = (
    <section className={card}>
      <div className="flex items-center justify-between"><h2 className="font-portal-heading text-lg font-bold text-slate-900">Orders</h2><Link href="/hq-x7k4/orders" className="text-sm font-medium text-cyan-700 hover:underline">All orders</Link></div>
      {orders.length === 0 ? <Empty>No recent orders for this organization.</Empty> : (
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-slate-500"><th scope="col" className="py-2.5 font-semibold">Order</th><th scope="col" className="px-3 py-2.5 font-semibold">Placed</th><th scope="col" className="px-3 py-2.5 font-semibold">Status</th><th scope="col" className="py-2.5 text-right font-semibold">Total</th></tr></thead>
          <tbody>{orders.map((x) => <tr key={x.order_id} className="border-b border-slate-50 last:border-0"><td className="py-3"><Link className="font-medium text-cyan-700 hover:underline" href={`/hq-x7k4/orders/${x.order_id}`}>{x.order_number}</Link></td><td className="px-3 py-3 text-slate-700">{ago(x.created_at)}</td><td className="px-3 py-3"><span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">{isOrderStatus(x.status) ? ORDER_LABELS[x.status] : x.status}</span></td><td className="py-3 text-right font-medium text-slate-900">{formatUsd(x.total_cents)}</td></tr>)}</tbody></table></div>
      )}
      <p className="mt-3 text-xs text-slate-400">Shows this organization&apos;s orders among the most recent 100 across all customers.</p>
    </section>
  );

  const invoicesPanel = (
    <section className={card}>
      <div className="flex items-center justify-between"><h2 className="font-portal-heading text-lg font-bold text-slate-900">Invoices</h2><Link href="/hq-x7k4/invoices" className="text-sm font-medium text-cyan-700 hover:underline">All invoices</Link></div>
      {invoices.length === 0 ? <Empty>No recent invoices for this organization.</Empty> : (
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-slate-500"><th scope="col" className="py-2.5 font-semibold">Invoice</th><th scope="col" className="px-3 py-2.5 font-semibold">Issued</th><th scope="col" className="px-3 py-2.5 font-semibold">Due</th><th scope="col" className="px-3 py-2.5 font-semibold">Status</th><th scope="col" className="px-3 py-2.5 text-right font-semibold">Total</th><th scope="col" className="py-2.5 text-right font-semibold">Paid</th></tr></thead>
          <tbody>{invoices.map((x) => <tr key={x.invoice_id} className="border-b border-slate-50 last:border-0"><td className="py-3"><Link className="font-medium text-cyan-700 hover:underline" href={`/hq-x7k4/invoices/${x.invoice_id}`}>{x.invoice_number}</Link></td><td className="px-3 py-3 text-slate-700">{ago(x.issued_at)}</td><td className="px-3 py-3 text-slate-700">{ago(x.due_at)}</td><td className="px-3 py-3"><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{INVOICE_STATUS_LABELS[x.status]}</span></td><td className="px-3 py-3 text-right text-slate-900">{formatCents(x.total_cents)}</td><td className="py-3 text-right text-slate-700">{formatCents(x.paid_cents)}</td></tr>)}</tbody></table></div>
      )}
      <p className="mt-3 text-xs text-slate-400">Shows this organization&apos;s invoices among the most recent 200 across all customers.</p>
    </section>
  );

  const auditPanel = (
    <section className={card}>
      <div className="flex items-center justify-between"><h2 className="font-portal-heading text-lg font-bold text-slate-900">Audit Log</h2><Link href="/hq-x7k4/audit" className="text-sm font-medium text-cyan-700 hover:underline">Full audit log</Link></div>
      {events.length === 0 ? <Empty>No audit events for this organization.</Empty> : (
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {events.map((e) => (
            <li key={e.id} className="py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">{e.occurred_at.slice(0, 19).replace('T', ' ')}</span>
                <span className="font-semibold text-slate-900">{e.action}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.outcome === 'success' ? 'bg-emerald-100 text-emerald-700' : e.outcome === 'denied' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>{e.outcome}</span>
                <span className="text-xs text-slate-500">{e.actor_kind}{e.actor_roles.length ? ` (${e.actor_roles.join(', ')})` : ''}</span>
              </div>
              {Object.keys(e.detail).length > 0 && <p className="mt-1 break-all font-portal-mono text-[11px] text-slate-500">{JSON.stringify(e.detail)}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const ic = 'h-4 w-4';
  const tabs: OrgTab[] = [
    { id: 'overview', label: 'Overview', icon: <Layers aria-hidden="true" className={ic} /> },
    { id: 'members', label: 'Members', icon: <Users aria-hidden="true" className={ic} /> },
    { id: 'pricing', label: 'Catalog & Pricing', icon: <Wallet aria-hidden="true" className={ic} />, href: `/hq-x7k4/pricing/${o.id}` },
    { id: 'fulfillment', label: 'Fulfillment Setup', icon: <Truck aria-hidden="true" className={ic} />, href: `/hq-x7k4/fulfillment/${o.id}` },
    { id: 'orders', label: 'Orders', icon: <ClipboardList aria-hidden="true" className={ic} /> },
    ...(canFinance ? [{ id: 'invoices', label: 'Invoices', icon: <FileText aria-hidden="true" className={ic} /> }] : []),
    ...(canAudit ? [{ id: 'audit', label: 'Audit Log', icon: <History aria-hidden="true" className={ic} /> }] : []),
  ];
  const panels: Record<string, ReactNode> = { overview, members, orders: ordersPanel, ...(canFinance ? { invoices: invoicesPanel } : {}), ...(canAudit ? { audit: auditPanel } : {}) };

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext={path} />
      {one(searchParams.note) === 'owner_pending' && <p role="note" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">The organization was created. The contact does not have a confirmed account yet: once they have signed up, add them under Members as an owner.</p>}
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/organizations" className="hover:text-slate-900">Organizations</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{o.name}</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className={`flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-bold ${tone(o.name)}`}>{initials(o.name)}</span>
            <div>
              <h1 className="font-portal-heading text-[30px] font-extrabold leading-tight tracking-tight text-slate-900">{o.name}</h1>
              <p className="text-sm text-slate-500">{o.code}, created {ago(o.created_at)}.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold ${PILL[o.status]}`}><span className="h-2 w-2 rounded-full bg-current" />{ORG_STATUS_LABELS[o.status]}</span>
            {canManage && (
              <DialogButton label="Change Status" icon={<ShieldCheck aria-hidden="true" className="h-4 w-4" />} title="Change status" description={ORG_STATUS_HINTS[o.status]} className="h-11 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow">{statusForm}</DialogButton>
            )}
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08}><OrgDetailTabs tabs={tabs} panels={panels} /></Reveal>
    </div>
  );
}
