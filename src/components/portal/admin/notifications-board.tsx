'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, FileText, Mail, RotateCcw, Save } from 'lucide-react';
import { useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';
import { saveTemplateAction } from '@/app/(portal)/hq-x7k4/aftersales-actions';
import type { TemplateRow } from '@/lib/portal/aftersales/server';

const panel = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 read-only:bg-slate-50';
const primary = 'inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-40 disabled:shadow-none';
const quiet = 'inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:border-cyan-300 hover:text-cyan-700 disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-700';
/** What the portal e-mails by itself (lib/portal/notify.ts and the billing and application mail). Keep in step with those. */
const AUTOMATIC: readonly (readonly [string, string, readonly string[]])[] = [
  ['accounts@', 'Accounts and security', ['Member added to an organization', 'Member role changed or access removed', 'Certificate published or withdrawn', 'New live API key', 'API key revoked by staff', 'Webhook switched off or on by staff']],
  ['orders@', 'Orders', ['Order placed', 'Order status changed', 'Catalog updated (when you choose to send it)']],
  ['billing@', 'Billing', ['New invoice', 'Payment reminder', 'Payment reported, confirmed, recorded or rejected', 'Invoice voided', 'Commission payout recorded', 'Enrolled for referral commission', 'Sales summary (on request, to you)']],
  ['fulfillment@', 'Fulfillment and stock', ['Onboarding step submitted or reviewed', 'Agreement ready or signed', 'Go-live', 'Fulfillment order status or cancellation', 'Inbound stock announced or received', 'Stock adjusted']],
];

type Tab = 'templates' | 'automatic';
type Props = { templates: readonly TemplateRow[]; templatesError: string | null; canEdit: boolean };

export function NotificationsBoard({ templates, templatesError, canEdit }: Props) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>('templates');
  const tabs: readonly (readonly [Tab, string])[] = [['templates', `Templates (${templates.length})`], ['automatic', 'All automatic emails']];
  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Notification sections" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {tabs.map(([id, text]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('relative px-4 py-3 text-sm font-medium transition-colors', tab === id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {text}{tab === id && <motion.span layoutId={reduce ? undefined : 'ntf-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" />}
          </button>
        ))}
      </div>
      {/* kept mounted so unsaved edits survive switching tabs */}
      <div className={tab === 'templates' ? '' : 'hidden'}><Templates templates={templates} error={templatesError} canEdit={canEdit} /></div>
      {tab === 'automatic' && (
        <div className="grid gap-4 md:grid-cols-2">
          {AUTOMATIC.map(([sender, title, events]) => (
            <section key={sender} className={panel}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><Mail aria-hidden="true" className="h-5 w-5" /></span>
                <div><h2 className="font-portal-heading text-lg font-bold text-slate-900">{title}</h2><p className="text-sm text-slate-500">Sent from {sender}</p></div>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">{events.map((e) => <li key={e} className="flex gap-2"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{e}</li>)}</ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

const USED: Record<string, string> = {
  invoice_issued: 'Sent when an invoice is raised.',
  payment_confirmed: 'Sent when you confirm or record a payment. The remaining balance is added.',
  payment_rejected: 'Sent when you reject a reported payment.',
  order_shipped: 'Sent when you mark a fulfillment order shipped.',
  certificate_available: 'Sent when you publish a certificate.',
  commission_payout: 'Sent when you record a commission payout.',
};
const words = (key: string) => key.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

function Templates({ templates, error, canEdit }: { templates: readonly TemplateRow[]; error: string | null; canEdit: boolean }) {
  const [key, setKey] = useState(templates[0]?.key ?? '');
  const [drafts, setDrafts] = useState<Record<string, { subject: string; body: string }>>({});
  const body = useRef<HTMLTextAreaElement>(null);
  const t = templates.find((x) => x.key === key) ?? templates[0];
  if (error || !t) return <section className={panel}><p role={error ? 'alert' : undefined} className="text-sm text-slate-600">{error ?? 'No templates.'}</p></section>;

  const draft = drafts[t.key] ?? { subject: t.subject, body: t.body };
  const dirty = draft.subject !== t.subject || draft.body !== t.body;
  const edit = (patch: Partial<typeof draft>) => setDrafts((d) => ({ ...d, [t.key]: { ...draft, ...patch } }));
  const reset = () => setDrafts((d) => Object.fromEntries(Object.entries(d).filter(([k]) => k !== t.key)));
  const insert = (v: string) => {
    const el = body.current;
    const at = el?.selectionStart ?? draft.body.length;
    edit({ body: draft.body.slice(0, at) + `{{${v}}}` + draft.body.slice(el?.selectionEnd ?? at) });
    el?.focus();
  };
  const label = (text: string, extra?: ReactNode) => <span className="mb-1 flex justify-between text-xs font-semibold text-slate-600">{text}{extra}</span>;

  return (
    <div className="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <section className={cn(panel, 'self-start p-3')}>
        <ul>
          {templates.map((x) => (
            <li key={x.key}>
              <button type="button" aria-current={x.key === t.key} onClick={() => setKey(x.key)} className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors', x.key === t.key ? 'bg-cyan-50' : 'hover:bg-slate-50')}>
                <FileText aria-hidden="true" className={cn('h-5 w-5 shrink-0', x.key === t.key ? 'text-cyan-600' : 'text-slate-400')} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{words(x.key)}</span><span className="block text-xs capitalize text-slate-500">{x.category}</span></span>
                {drafts[x.key] && (drafts[x.key]!.subject !== x.subject || drafts[x.key]!.body !== x.body) && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Unsaved</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className={panel}>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="mr-auto font-portal-heading text-lg font-bold text-slate-900">{words(t.key)}</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">{t.category}</span>
        </div>
        <p className="mt-2 rounded-xl bg-cyan-50 px-3.5 py-2.5 text-sm text-cyan-900">{USED[t.key] ?? 'Used for this automatic e-mail.'} A button to the portal is added under your text.</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Placeholders:</span>
          {t.variables.length === 0 && <span>none</span>}
          {t.variables.map((v) => <button key={v} type="button" disabled={!canEdit} onClick={() => insert(v)} title="Insert into the body" className="rounded-full bg-cyan-50 px-2.5 py-1 font-portal-mono font-semibold text-cyan-700 hover:bg-cyan-100">{`{{${v}}}`}</button>)}
        </div>
        <form action={saveTemplateAction} className="mt-3 space-y-3">
          <input type="hidden" name="key" value={t.key} />
          <label className="block">{label('Subject')}<input name="subject" required maxLength={150} readOnly={!canEdit} value={draft.subject} onChange={(e) => edit({ subject: e.target.value })} className={input} /></label>
          <label className="block">{label('Body (plain text)', <span className="font-normal tabular-nums text-slate-400">{draft.body.length} / 4000</span>)}<textarea ref={body} name="body" required rows={10} maxLength={4000} readOnly={!canEdit} value={draft.body} onChange={(e) => edit({ body: e.target.value })} className={input} /></label>
          {canEdit && (
            <div className="flex justify-end gap-2">
              <button type="button" onClick={reset} disabled={!dirty} className={quiet}><RotateCcw aria-hidden="true" className="h-4 w-4" />Reset</button>
              <button type="submit" disabled={!dirty} className={primary}><Save aria-hidden="true" className="h-4 w-4" />Save template</button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
