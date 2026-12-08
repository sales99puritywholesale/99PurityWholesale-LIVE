'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, Mail, Pencil, Plus, Search, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { addMemberAction, bulkOrgProductAction, emailCatalogAction, setMarkupRuleAction, setOrgProductAction } from '@/app/(portal)/hq-x7k4/commerce-actions';
import { formatE4, formatUsd, priceFor, type MarkupRule } from '@/lib/portal/commerce/pricing';
import type { AdminProduct, AdminRule } from '@/lib/portal/commerce/server';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { Select } from '../ui/select';
import { DialogButton } from './dialog-button';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';
const primary = 'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const quiet = 'inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40';
const PAGE = 15;

export type CatalogRow = { product_id: string; name: string; slug: string; assigned: boolean; available: boolean; priced: boolean };
type State = 'published' | 'unavailable' | 'none';
const STATE: Record<State, readonly [string, string]> = { published: ['Published', 'bg-emerald-100 text-emerald-700'], unavailable: ['Unavailable', 'bg-amber-100 text-amber-700'], none: ['Not published', 'bg-slate-100 text-slate-600'] };
const stateOf = (p: CatalogRow): State => (!p.assigned ? 'none' : p.available ? 'published' : 'unavailable');
type Tab = 'products' | 'rules' | 'members';

export function OrgPricingBoard({ orgId, products, rules, catalog, members }: { orgId: string; products: readonly CatalogRow[]; rules: readonly AdminRule[]; catalog: readonly AdminProduct[]; members: number | null }) {
  const reduce = useReducedMotion();
  const sent = useSearchParams()?.get('sent') ?? '';
  const [tab, setTab] = useState<Tab>('products');
  const [q, setQ] = useState('');
  const [show, setShow] = useState<'all' | State>('all');
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<AdminRule | 'new' | null>(null);
  useEffect(() => setPage(1), [q, show]);
  useEffect(() => { setPicked(new Set()); setEditing(null); }, [products, rules]);

  // the same arithmetic the checkout uses
  const markup: MarkupRule[] = rules.map((r) => ({ kind: r.kind, productId: r.product_id, type: r.markup_type, valueE4: r.value_e4, isActive: r.is_active, repMinPercentE4: r.rep_min_percent_e4, repMaxPercentE4: r.rep_max_percent_e4, repMinFixedE4: r.rep_min_fixed_e4, repMaxFixedE4: r.rep_max_fixed_e4 }));
  const byId = new Map(catalog.map((p) => [p.product_id, p]));
  const prices = (id: string) => (byId.get(id)?.variants ?? []).filter((v) => v.status === 'active').flatMap((v) => {
    const b = priceFor(markup, id, v.base_price_cents, v.min_price_cents);
    return b ? [{ spec: v.spec, sku: v.sku, base: b.base, unit: b.unit }] : [];
  });
  const range = (n: number[]) => (n.length === 0 ? '–' : Math.min(...n) === Math.max(...n) ? formatUsd(n[0]!) : `${formatUsd(Math.min(...n))} – ${formatUsd(Math.max(...n))}`);

  const needle = q.trim().toLowerCase();
  const list = products.filter((p) => (show === 'all' || stateOf(p) === show) && (!needle || p.name.toLowerCase().includes(needle) || p.slug.includes(needle)));
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(page, pages);
  const rows = list.slice((cur - 1) * PAGE, cur * PAGE);
  const allMatching = list.length > 0 && list.every((p) => picked.has(p.product_id));
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n; });
  const published = products.filter((p) => p.assigned && p.available).length;

  const exportCsv = () => {
    const esc = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
    const out = [['product', 'variant', 'sku', 'customer_price'], ...products.filter((p) => p.assigned && p.available).flatMap((p) => prices(p.product_id).map((v) => [p.name, v.spec, v.sku, (v.unit / 100).toFixed(2)]))];
    const url = URL.createObjectURL(new Blob([out.map((r) => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'price-list.csv' });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };
  const hidden = (<><input type="hidden" name="organizationId" value={orgId} /><input type="hidden" name="q" value={q} /></>);
  const tabs: readonly (readonly [Tab, string])[] = [['products', `Products (${published} published)`], ['rules', `Markup rules (${rules.filter((r) => r.is_active).length})`], ['members', members === null ? 'Members' : `Members (${members})`]];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 border-b border-slate-200">
        <div role="tablist" aria-label="Sections" className="mr-auto flex flex-wrap gap-x-1">
          {tabs.map(([id, text]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('relative px-4 py-3 text-sm font-medium transition-colors', tab === id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
              {text}{tab === id && <motion.span layoutId={reduce ? undefined : 'opr-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" />}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pb-2">
          <button type="button" onClick={exportCsv} disabled={published === 0} className={quiet}><Download aria-hidden="true" className="h-4 w-4" />Price list</button>
          <DialogButton key={sent} label="Email customer" icon={<Mail aria-hidden="true" className="h-4 w-4" />} disabled={published === 0} title="Tell the customer their catalog changed?" description="The owners and members get a short email with a link to their catalog. No prices are included in the email." className={quiet}>
            <form action={emailCatalogAction}><input type="hidden" name="organizationId" value={orgId} /><button type="submit" className="w-full rounded-full bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700">Send email</button></form>
          </DialogButton>
        </div>
      </div>

      {tab === 'products' && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search products</span>
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." className={cn(input, 'rounded-full pl-11')} />
            </label>
            <div role="group" aria-label="Show" className="flex rounded-full bg-slate-100 p-1">
              {(['all', 'published', 'unavailable', 'none'] as const).map((s) => <button key={s} type="button" aria-pressed={show === s} onClick={() => setShow(s)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all', show === s ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600')}>{s === 'all' ? 'All' : STATE[s][0]}</button>)}
            </div>
          </div>
          {picked.size > 0 && (
            <motion.div initial={reduce ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cyan-50 px-5 py-3">
              <p className="mr-auto text-sm font-semibold text-cyan-900">{picked.size} selected</p>
              {([['assign', 'Publish'], ['hide', 'Make unavailable'], ['unassign', 'Unpublish']] as const).map(([mode, text]) => (
                <form key={mode} action={bulkOrgProductAction}>
                  <input type="hidden" name="organizationId" value={orgId} /><input type="hidden" name="mode" value={mode} />
                  {/* only priced products can be published or kept as unavailable */}
                  <input type="hidden" name="ids" value={JSON.stringify(products.filter((p) => picked.has(p.product_id) && (mode === 'unassign' ? p.assigned : p.priced)).map((p) => p.product_id))} />
                  <button type="submit" disabled={!products.some((p) => picked.has(p.product_id) && (mode === 'unassign' ? p.assigned : p.priced))} className={quiet}>{text}</button>
                </form>
              ))}
              <button type="button" onClick={() => setPicked(new Set())} className="text-sm font-semibold text-slate-500 hover:text-slate-800">Clear</button>
            </motion.div>
          )}
          <section className={panel}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <caption className="sr-only">Products for this organization</caption>
                <thead><tr className="border-b border-slate-100 text-slate-500">
                  <th scope="col" className="w-10 px-5 py-3.5"><input type="checkbox" aria-label={`Select all ${list.length} matching products`} checked={allMatching} onChange={() => setPicked(allMatching ? new Set() : new Set(list.map((p) => p.product_id)))} /></th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Product</th><th scope="col" className="px-3 py-3.5 font-semibold">Base price</th><th scope="col" className="px-3 py-3.5 font-semibold">This customer pays</th><th scope="col" className="px-3 py-3.5 font-semibold">Status</th><th scope="col" className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr></thead>
                <tbody>
                  {rows.map((p) => {
                    const v = prices(p.product_id);
                    const s = stateOf(p);
                    return (
                      <motion.tr key={p.product_id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn('border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/30', picked.has(p.product_id) && 'bg-cyan-50/50')}>
                        <td className="px-5 py-3.5"><input type="checkbox" aria-label={`Select ${p.name}`} checked={picked.has(p.product_id)} onChange={() => toggle(p.product_id)} /></td>
                        <td className="px-3 py-3.5 font-semibold text-slate-900">{p.name}{!p.priced && <p className="text-xs font-normal text-amber-700">Needs a base and floor price. <Link href="/hq-x7k4/products" className="underline">Set prices</Link></p>}</td>
                        <td className="whitespace-nowrap px-3 py-3.5 tabular-nums text-slate-500">{range(v.map((x) => x.base))}</td>
                        <td className="whitespace-nowrap px-3 py-3.5 font-semibold tabular-nums text-slate-900" title={v.map((x) => `${x.spec}: ${formatUsd(x.unit)}`).join('\n')}>{range(v.map((x) => x.unit))}</td>
                        <td className="px-3 py-3.5"><span className={cn('whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', STATE[s][1])}>{STATE[s][0]}</span></td>
                        <td className="px-5 py-3.5">
                          <div className="flex justify-end gap-2">
                            {(s === 'published' ? ([['hide', 'Pause'], ['unassign', 'Unpublish']] as const) : s === 'unavailable' ? ([['assign', 'Resume'], ['unassign', 'Unpublish']] as const) : ([['assign', 'Publish']] as const)).map(([mode, text]) => (
                              <form key={mode} action={setOrgProductAction}>
                                {hidden}<input type="hidden" name="productId" value={p.product_id} /><input type="hidden" name="mode" value={mode} />
                                <button type="submit" disabled={mode !== 'unassign' && !p.priced} className={cn(quiet, 'h-9', mode === 'assign' && 'border-cyan-200 text-cyan-700')}>{text}</button>
                              </form>
                            ))}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
              {list.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">Nothing matches.</p>}
            </div>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center justify-end gap-3 border-t border-slate-100 px-5 py-3 text-sm text-slate-600">
                <button type="button" onClick={() => setPage(cur - 1)} disabled={cur === 1} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
                Page {cur} of {pages}
                <button type="button" onClick={() => setPage(cur + 1)} disabled={cur === pages} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
              </nav>
            )}
          </section>
        </>
      )}

      {tab === 'rules' && (
        <section className={cn(panel, 'p-5')}>
          <div className="flex flex-wrap items-center gap-3">
            <p className="mr-auto text-sm text-slate-500">A rule for one product beats the rule for all products. Changes apply to future orders only.</p>
            <button type="button" onClick={() => setEditing('new')} className={primary}><Plus aria-hidden="true" className="h-4 w-4" />Add rule</button>
          </div>
          {rules.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No rules yet: this customer pays the base price, never below the floor.</p>}
          <ul className="mt-2 divide-y divide-slate-100">
            {rules.map((r) => (
              <li key={r.rule_id} className="flex flex-wrap items-center gap-4 py-3.5">
                <span className={cn('min-w-[6rem] rounded-xl bg-cyan-50 px-3 py-2 text-center font-portal-heading text-lg font-extrabold', r.is_active ? 'text-cyan-700' : 'text-slate-400')}>{r.markup_type === 'percent' ? `+${formatE4(r.value_e4)}%` : `+$${formatE4(r.value_e4)}`}</span>
                <div className="mr-auto">
                  <p className="text-sm font-semibold text-slate-900">{r.product_name ?? 'All products'}</p>
                  <p className="text-xs text-slate-500">{r.kind === 'organization' ? 'Organization markup, on the base price' : 'Representative markup, on the organization price'}{bounds(r)}</p>
                </div>
                <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', r.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{r.is_active ? 'Active' : 'Off'}</span>
                <button type="button" onClick={() => setEditing(r)} className={quiet}><Pencil aria-hidden="true" className="h-4 w-4" />Edit</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'members' && (
        <section className={cn(panel, 'max-w-xl p-5')}>
          <h2 className="font-portal-heading text-lg font-bold text-slate-900">Add member</h2>
          <p className="text-sm text-slate-500">The person needs a confirmed account first. They are emailed once added.</p>
          <form key={members ?? 0} action={addMemberAction} className="mt-4 space-y-3">
            <input type="hidden" name="organizationId" value={orgId} />
            <label className="block"><span className={lab}>Email</span><input name="email" type="email" required maxLength={254} className={input} /></label>
            <label className="block"><span className={lab}>Role</span><Select name="role" defaultValue="member" className={input}><option value="member">Member</option><option value="owner">Owner</option></Select></label>
            <button type="submit" className={cn(primary, 'w-full')}><UserPlus aria-hidden="true" className="h-4 w-4" />Add member</button>
          </form>
          <Link href={`/hq-x7k4/organizations/${orgId}`} className="mt-4 inline-block text-sm font-semibold text-cyan-700 hover:underline">See members and organization details</Link>
        </section>
      )}

      <Dialog open={editing !== null} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        {editing !== null && <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto"><RuleForm orgId={orgId} rule={editing === 'new' ? null : editing} products={products} /></DialogContent>}
      </Dialog>
    </div>
  );
}

const opt = (e4: number | null) => (e4 === null ? '' : formatE4(e4));
function bounds(r: AdminRule) {
  const parts: string[] = [];
  if (r.rep_min_percent_e4 !== null || r.rep_max_percent_e4 !== null) parts.push(`representatives ${opt(r.rep_min_percent_e4) || '0'}% to ${opt(r.rep_max_percent_e4) || 'any'}%`);
  if (r.rep_min_fixed_e4 !== null || r.rep_max_fixed_e4 !== null) parts.push(`representatives $${opt(r.rep_min_fixed_e4) || '0'} to $${opt(r.rep_max_fixed_e4) || 'any'}`);
  return parts.length ? ` · ${parts.join('; ')}` : '';
}

/** Saving replaces the rule with the same kind and scope, so those two are fixed when editing. */
function RuleForm({ orgId, rule, products }: { orgId: string; rule: AdminRule | null; products: readonly CatalogRow[] }) {
  const [kind, setKind] = useState<string>(rule?.kind ?? 'organization');
  const [type, setType] = useState<string>(rule?.markup_type ?? 'percent');
  const field = (name: string, label: string, value: string, required = false) => <label className="block"><span className={lab}>{label}</span><input name={name} defaultValue={value} required={required} inputMode="decimal" className={input} /></label>;
  return (
    <>
      <DialogHeader><DialogTitle>{rule ? 'Edit rule' : 'Add rule'}</DialogTitle><DialogDescription>{rule ? `${rule.kind === 'organization' ? 'Organization' : 'Representative'} markup on ${rule.product_name ?? 'all products'}.` : 'A rule with the same kind and product replaces the old one.'}</DialogDescription></DialogHeader>
      <form action={setMarkupRuleAction} className="space-y-3">
        <input type="hidden" name="organizationId" value={orgId} />
        {rule ? (<><input type="hidden" name="kind" value={rule.kind} /><input type="hidden" name="productId" value={rule.product_id ?? ''} /></>) : (
          <>
            <label className="block"><span className={lab}>Kind</span><Select name="kind" value={kind} onChange={(e) => setKind(e.target.value)} className={input}><option value="organization">Organization (on the base price)</option><option value="representative">Representative (on the organization price)</option></Select></label>
            <label className="block"><span className={lab}>Applies to</span><Select name="productId" defaultValue="" className={input}><option value="">All products</option>{products.map((p) => <option key={p.product_id} value={p.product_id}>{p.name}</option>)}</Select></label>
          </>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="block"><span className={lab}>Type</span><Select name="type" value={type} onChange={(e) => setType(e.target.value)} className={input}><option value="percent">Percent</option><option value="fixed">Fixed amount (USD)</option></Select></label>
          {field('value', type === 'percent' ? 'Markup (%)' : 'Markup (USD)', rule ? formatE4(rule.value_e4) : '', true)}
        </div>
        {kind === 'organization' && (
          <fieldset className="rounded-2xl bg-slate-50 p-3">
            <legend className="sr-only">Representative limits</legend>
            <p className="mb-2 text-xs text-slate-500">Optional limits on what a representative may add.</p>
            <div className="grid grid-cols-2 gap-3">
              {field('minPercent', 'Min percent', opt(rule?.rep_min_percent_e4 ?? null))}
              {field('maxPercent', 'Max percent', opt(rule?.rep_max_percent_e4 ?? null))}
              {field('minFixed', 'Min USD', opt(rule?.rep_min_fixed_e4 ?? null))}
              {field('maxFixed', 'Max USD', opt(rule?.rep_max_fixed_e4 ?? null))}
            </div>
          </fieldset>
        )}
        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" name="active" defaultChecked={rule?.is_active ?? true} />Rule is active</label>
        <button type="submit" className={cn(primary, 'w-full')}>Save rule</button>
      </form>
    </>
  );
}
