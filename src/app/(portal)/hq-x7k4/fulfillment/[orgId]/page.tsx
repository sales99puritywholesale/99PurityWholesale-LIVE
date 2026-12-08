import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminOnboardingGet, documentUrl } from '@/lib/portal/onboarding/server';
import {
  GATE_TITLES, LABEL_TEMPLATE_LABELS, STEP_COUNT, STEP_GATES, STORE_METHOD_LABELS, approvedCount, canReview, missingGates, stepDef, stepLabel, viewOf, type StepStatus, type StepView,
} from '@/lib/portal/onboarding/steps';
import { formatCents } from '@/lib/portal/billing/invoices';
import { uuid } from '@/lib/portal/onboarding/schemas';
import { ChevronRight, ClipboardList, FileSignature, FileText, History, ListChecks } from 'lucide-react';
import { initials, tone } from '@/components/portal/admin/avatar';
import { Reveal } from '@/components/portal/admin/motion';
import { OrgDetailTabs, type OrgTab } from '@/components/portal/admin/org-detail-tabs';
import { OnboardingSteps, SetupProgress, type StepItem } from '@/components/portal/admin/onboarding-steps';
import { PortalStatusPill, type StatusTone } from '@/components/portal/portal-status';
import { Field, Flash, INPUT, type Sp } from '@/components/portal/commerce-ui';
import {
  createSetupInvoicesAction, goLiveAction, offerAgreementAction, reviewLabelAction, reviewMappingAction, reviewStepAction, setFundingAction,
} from '../../onboarding-actions';
import { Select } from '@/components/portal/ui/select';
import { FileField } from '@/components/portal/ui/fields';

export const metadata: Metadata = { title: 'Fulfillment onboarding' };
const BTN = 'rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5';
const BTNQ = 'rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow';
const TONE: Record<StepView, StatusTone> = { locked: 'neutral', todo: 'info', in_progress: 'info', submitted: 'warning', approved: 'success', rejected: 'danger' };
const ITEM_TONE: Record<string, StatusTone> = { draft: 'neutral', submitted: 'warning', approved: 'success', rejected: 'danger', verified: 'success' };

export default async function Page({ params, searchParams }: { params: { orgId: string }; searchParams: Sp }) {
  const path = `/hq-x7k4/fulfillment/${params.orgId}`;
  await requireStaffCapability(path, 'onboarding.review');
  if (!uuid.safeParse(params.orgId).success) notFound();
  const res = await adminOnboardingGet(params.orgId);
  if (!res.ok) notFound();
  const { organization: org, state, gates, submissions, events } = res.data;
  const ctx = await getStaffAccessContext();
  const canFinance = evaluateCapability(ctx, 'financial.write').allowed;
  const canGoLive = evaluateCapability(ctx, 'onboarding.golive').allowed;
  const statuses = Object.fromEntries(state.steps.map((s) => [s.step_no, s.status as StepStatus])) as Record<number, StepStatus>;
  const recorded = new Set(gates.filter((g) => g.status === 'recorded').map((g) => g.code));
  const latest = (no: number) => submissions.filter((s) => s.step_no === no).sort((a, b) => b.version - a.version)[0];
  const urls = new Map<string, string>();
  const paths = [...state.labels.map((l) => l.storage_path), ...(state.agreement ? [state.agreement.offered_document.storage_path, ...(state.agreement.signed_document ? [state.agreement.signed_document.storage_path] : [])] : [])];
  await Promise.all(paths.map(async (p) => { const u = await documentUrl(p); if (u) urls.set(p, u); }));
  const link = (p: string, name: string) => (urls.get(p) ? <a className="underline" href={urls.get(p)} target="_blank" rel="noopener noreferrer">{name}</a> : <span>{name}</span>);
  const hidden = <input type="hidden" name="organizationId" value={org.id} />;

  const itemReview = (action: (f: FormData) => Promise<void>, id: string) => (
    <form action={action} className="mt-2 flex flex-wrap items-end gap-2">
      {hidden}
      <input type="hidden" name="id" value={id} />
      <input name="reason" maxLength={300} placeholder="Reason (needed to reject)" className={`${INPUT} max-w-xs`} />
      <button name="decision" value="approve" type="submit" className={BTN}>Approve</button>
      <button name="decision" value="reject" type="submit" className={BTNQ}>Reject</button>
    </form>
  );
  const stepReview = (no: number) => (
    <form action={reviewStepAction} className="mt-4 grid gap-3 border-t border-portal-border pt-4 sm:grid-cols-2">
      {hidden}
      <input type="hidden" name="stepNo" value={no} />
      <Field label="Reason (needed to reject)"><input name="reason" maxLength={300} className={INPUT} /></Field>
      <Field label="Instructions for the customer (optional)"><input name="instructions" maxLength={500} className={INPUT} /></Field>
      <div className="flex gap-2 sm:col-span-2">
        <button name="decision" value="approve" type="submit" className={BTN}>Approve step {no}</button>
        <button name="decision" value="reject" type="submit" className={BTNQ}>Send back</button>
      </div>
    </form>
  );
  const gateNote = (no: number) => {
    const miss = missingGates(no, recorded);
    return (STEP_GATES[no]?.length ?? 0) > 0 ? (
      <p className={`mt-2 text-xs ${miss.length ? 'text-portal-danger' : 'text-portal-muted'}`}>
        Needs gates: {STEP_GATES[no]?.join(', ')}{miss.length ? ` (missing ${miss.join(', ')}: ${miss.map((g) => GATE_TITLES[g]).join('; ')})` : ' (all recorded)'}. <Link className="underline" href="/hq-x7k4/fulfillment/gates">Gates</Link>
      </p>
    ) : null;
  };

  const detail = (no: number) => {
    switch (no) {
      case 1:
        return (
          <ul className="divide-y divide-portal-border text-sm">
            {state.mappings.map((m) => (
              <li key={m.id} className="py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-portal-text">{m.product_name} {m.spec} <span className="portal-id text-xs">{m.external_sku}</span> <span className="text-xs text-portal-muted">x{m.units_per_pack}, {m.internal_sku}{m.barcode ? `, barcode ${m.barcode}` : ''}{m.weight_grams ? `, ${m.weight_grams} g` : ''}</span></span>
                  <PortalStatusPill label={m.status} tone={ITEM_TONE[m.status] ?? 'neutral'} />
                </div>
                {m.status === 'submitted' && itemReview(reviewMappingAction, m.id)}
              </li>
            ))}
            {state.mappings.length === 0 && <li className="py-2.5 text-portal-muted">No products yet.</li>}
          </ul>
        );
      case 2:
        return (
          <>
            <ul className="divide-y divide-portal-border text-sm">
              {state.labels.map((l) => {
                const m = state.mappings.find((x) => x.id === l.sku_mapping_id);
                return (
                  <li key={l.id} className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-portal-text">{m?.product_name} {m?.spec} ({LABEL_TEMPLATE_LABELS[l.template]}): {link(l.storage_path, l.file_name)}</span>
                      <PortalStatusPill label={l.status} tone={ITEM_TONE[l.status] ?? 'neutral'} />
                    </div>
                    {l.status === 'submitted' && itemReview(reviewLabelAction, l.id)}
                  </li>
                );
              })}
              {state.labels.length === 0 && <li className="py-2.5 text-portal-muted">No label artwork yet.</li>}
            </ul>
            {gateNote(2)}
          </>
        );
      case 3:
        return <p className="text-sm text-portal-text">{state.packaging.options.find((o) => o.id === state.packaging.selection?.option_id)?.name ?? 'No packaging selected.'}{state.packaging.selection?.notes ? ` (${state.packaging.selection.notes})` : ''}</p>;
      case 4:
        return state.store ? (
          <p className="text-sm text-portal-text">{STORE_METHOD_LABELS[state.store.method]} {state.store.store_url ?? ''}{state.store.webhook_url ? `, webhook ${state.store.webhook_url}` : ''}{state.store.notes ? ` (${state.store.notes})` : ''} <PortalStatusPill label={state.store.status} tone={ITEM_TONE[state.store.status] ?? 'neutral'} /></p>
        ) : <p className="text-sm text-portal-muted">No store connection yet.</p>;
      case 5:
        return <p className="text-sm text-portal-text">{state.test_order_ready ? 'A sandbox order was received.' : 'No sandbox order yet. After checking a test order by hand you can approve this step directly.'}</p>;
      case 6:
        return (
          <div className="space-y-3 text-sm text-portal-text">
            <p>
              Agreement:{' '}
              {state.agreement ? <>{link(state.agreement.offered_document.storage_path, state.agreement.offered_document.file_name)} <PortalStatusPill label={state.agreement.status === 'signed' ? 'Signed' : 'Offered'} tone={state.agreement.status === 'signed' ? 'success' : 'warning'} />{state.agreement.status === 'signed' ? <span className="text-xs text-portal-muted"> by {state.agreement.signer_name}, {state.agreement.signer_title}{state.agreement.signed_document ? <> ({link(state.agreement.signed_document.storage_path, 'signed copy')})</> : null}</span> : null}</> : 'not offered yet'}
            </p>
            {(!state.agreement || state.agreement.status !== 'signed') && (
              <form action={offerAgreementAction} encType="multipart/form-data" className="flex flex-wrap items-end gap-2">
                {hidden}
                <Field label="Agreement document (PDF, PNG or JPEG)"><FileField name="file" required accept="application/pdf,image/png,image/jpeg" /></Field>
                <button type="submit" className={BTNQ}>{state.agreement ? 'Replace agreement' : 'Send agreement'}</button>
              </form>
            )}
            <p>
              Setup invoice:{' '}
              {state.setup_invoice ? <><Link className="portal-id" href={`/hq-x7k4/invoices/${state.setup_invoice.invoice_id}`}>{state.setup_invoice.invoice_number}</Link> {formatCents(state.setup_invoice.total_cents)} <PortalStatusPill label={state.setup_invoice.status === 'paid' ? 'Paid' : 'Unpaid'} tone={state.setup_invoice.status === 'paid' ? 'success' : 'warning'} /></> : state.funding?.type === 'waived' ? 'waived' : 'not created yet'}
            </p>
            {!state.funding && canFinance && (
              <form action={createSetupInvoicesAction} className="flex flex-wrap items-end gap-2">
                {hidden}
                <Field label="Setup fee (USD)"><input name="setup" inputMode="decimal" defaultValue="4000.00" className={INPUT} /></Field>
                <Field label="Prepaid funding (USD)"><input name="funding" inputMode="decimal" defaultValue="1000.00" className={INPUT} /></Field>
                <button type="submit" className={BTNQ}>Create setup invoices</button>
              </form>
            )}
          </div>
        );
      case 7:
        return (
          <div className="space-y-3 text-sm text-portal-text">
            <p>
              {state.funding ? <>{state.funding.type === 'waived' ? 'Waived' : state.funding.type === 'credit_terms' ? 'Credit terms' : `${formatCents(state.funding.amount_cents)} by invoice`}{state.funding.invoice_id ? <> <Link className="portal-id" href={`/hq-x7k4/invoices/${state.funding.invoice_id}`}>{state.funding.invoice_number}</Link></> : null} <PortalStatusPill label={state.funding.met ? 'Met' : 'Not met yet'} tone={state.funding.met ? 'success' : 'warning'} /></> : 'No funding requirement yet (create the setup invoices in step 6).'}
            </p>
            {canFinance && (
              <form action={setFundingAction} className="flex flex-wrap items-end gap-2">
                {hidden}
                <Field label="Replace the requirement with">
                  <Select name="type" className={INPUT} defaultValue="waived"><option value="waived">Waiver</option><option value="credit_terms">Approved credit terms</option></Select>
                </Field>
                <Field label="Reason (required)"><input name="reason" required maxLength={300} className={INPUT} /></Field>
                <button type="submit" className={BTNQ}>Apply</button>
              </form>
            )}
          </div>
        );
      case 8: {
        const s = latest(8);
        return s ? <pre className="overflow-x-auto rounded-lg bg-portal-canvas p-3 text-xs text-portal-text">{JSON.stringify(s.data, null, 2)}</pre> : <p className="text-sm text-portal-muted">Not submitted yet.</p>;
      }
      default:
        return (
          <div className="space-y-2 text-sm text-portal-text">
            <p>{state.instance.status === 'live' ? `Live since ${state.instance.live_at?.slice(0, 10)}.` : 'Steps 1 to 8 approved and gates G1, G2, G4, G5, G6 recorded are required.'}</p>
            {gateNote(9)}
            {state.instance.status !== 'live' && (canGoLive ? (
              <form action={goLiveAction} className="mt-2">
                {hidden}
                <button type="submit" className={BTN}>Go live</button>
              </form>
            ) : <p className="text-xs text-portal-muted">Only an administrator can take an organization live.</p>)}
          </div>
        );
    }
  };

  const DESC: Record<number, string> = {
    1: 'Add the products you want us to fulfill.', 2: 'Provide label designs for your products.', 3: 'Tell us your packaging preferences.', 4: 'Integrate your store for order sync.', 5: 'Submit a test order to validate the setup.',
    6: 'Review and sign the fulfillment agreement and pay the setup fee.', 7: 'Add the required account funding to start fulfillment.', 8: "We'll review your setup and confirm everything is ready.", 9: 'Activate fulfillment and start processing live orders.',
  };
  const stepBody = (s: (typeof state.steps)[number]) => {
    const def = stepDef(s.step_no);
    const view = viewOf(s.step_no, statuses);
    const reviewable = canReview(s.step_no, statuses) && s.step_no !== 9 && !(s.step_no === 5 && view === 'locked');
    return (
      <div>
        {detail(s.step_no)}
        {s.review_reason && s.status === 'rejected' && <p className="mt-2 text-xs text-portal-danger">Sent back: {s.review_reason}{s.review_instructions ? ` (${s.review_instructions})` : ''}</p>}
        {reviewable && stepReview(s.step_no)}
        {def?.owner === 'customer' && view !== 'approved' && <p className="mt-3 text-xs text-slate-500">This step is completed by the customer; staff review it once it is submitted.</p>}
      </div>
    );
  };
  const items: StepItem[] = state.steps.flatMap((s) => {
    const def = stepDef(s.step_no);
    if (!def) return [];
    const view = viewOf(s.step_no, statuses);
    return [{ no: s.step_no, title: s.title, description: DESC[s.step_no] ?? '', staff: def.owner === 'staff', view, label: stepLabel(def, view), body: stepBody(s) }];
  });
  const approved = approvedCount(statuses);
  const live = state.instance.status === 'live';
  const card = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
  const human = (e: string) => e.replace(/[_.]/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const ACTOR: Record<string, string> = { organization_user: 'Customer', staff: 'Staff', system: 'System' };

  const sidebar = (
    <div className="space-y-5">
      <section className={card}>
        <SetupProgress approved={approved} total={STEP_COUNT} current={(() => { const c = items.find((i) => i.view !== 'approved' && i.view !== 'locked'); return c ? { no: c.no, title: c.title } : null; })()} note={live ? 'Fulfillment is live. Orders are processed for this organization.' : !state.started ? 'The customer has not started the setup yet. You can already prepare the agreement and setup invoices from step 6 once steps 1 to 3 are approved.' : 'Steps unlock one after another as each earlier step is approved.'} />
      </section>
      <section className={card}>
        <h2 className="font-portal-heading text-lg font-bold text-slate-900">Organization details</h2>
        <dl className="mt-3 divide-y divide-slate-100 text-sm">
          <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Organization</dt><dd className="font-medium text-slate-900">{org.name}</dd></div>
          <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Organization ID</dt><dd className="font-medium text-slate-900">{org.code}</dd></div>
          <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Payment terms</dt><dd><span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-violet-700">{org.payment_terms}</span></dd></div>
          <div className="grid grid-cols-[8rem_1fr] gap-3 py-2.5"><dt className="text-slate-500">Fulfillment status</dt><dd><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${live ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}>{live ? 'Live' : 'In setup'}</span></dd></div>
        </dl>
      </section>
      <section className={card}>
        <h2 className="font-portal-heading text-lg font-bold text-slate-900">History</h2>
        {events.length === 0 ? (
          <div className="mt-4 flex flex-col items-center py-4 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><History aria-hidden="true" className="h-6 w-6" /></span><p className="mt-3 font-semibold text-slate-900">No events yet</p><p className="text-sm text-slate-500">Activity related to this fulfillment onboarding will appear here.</p></div>
        ) : (
          <ol className="mt-4 max-h-[26rem] space-y-4 overflow-y-auto border-l-2 border-slate-100 pl-5 pr-1">
            {events.map((e, i) => (
              <li key={i} className="relative">
                <span aria-hidden="true" className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-cyan-500 ring-2 ring-cyan-100" />
                <p className="text-sm font-semibold text-slate-900">{human(e.event)}{e.step_no ? ` (step ${e.step_no})` : ''}</p>
                <p className="text-xs text-slate-500">{e.at.slice(0, 16).replace('T', ' ')} UTC · {ACTOR[e.actor_kind] ?? e.actor_kind}</p>
                {e.note && <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">{e.note}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );

  const onboarding = (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <section className={card}>
        <h2 className="font-portal-heading text-[26px] font-extrabold tracking-tight text-slate-900">Set up fulfillment</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">Complete the steps below to get {org.name} live for fulfillment.</p>
        <OnboardingSteps steps={items} />
      </section>
      {sidebar}
    </div>
  );

  const agreement = (
    <div className="grid gap-5 lg:grid-cols-2">
      {[6, 7].map((no) => {
        const s = state.steps.find((x) => x.step_no === no);
        const def = stepDef(no);
        if (!s || !def) return null;
        const view = viewOf(no, statuses);
        return (
          <section key={no} className={card}>
            <div className="flex items-center justify-between gap-3"><h2 className="font-portal-heading text-lg font-bold text-slate-900">{s.title}</h2><PortalStatusPill label={stepLabel(def, view)} tone={TONE[view]} /></div>
            <div className="mt-3">{view === 'locked' ? <p className="text-sm text-slate-500">Locked until: {def.dependsOn.filter((d) => statuses[d] !== 'approved').map((d) => stepDef(d)?.title).join(', ')}.</p> : stepBody(s)}</div>
          </section>
        );
      })}
    </div>
  );

  const ic = 'h-4 w-4';
  const tabs: OrgTab[] = [
    { id: 'onboarding', label: 'Onboarding', icon: <ListChecks aria-hidden="true" className={ic} /> },
    { id: 'agreement', label: 'Agreement & Setup', icon: <FileSignature aria-hidden="true" className={ic} /> },
    { id: 'invoices', label: 'Invoices', icon: <FileText aria-hidden="true" className={ic} />, href: `/hq-x7k4/organizations/${org.id}?tab=invoices` },
    { id: 'orders', label: 'Orders', icon: <ClipboardList aria-hidden="true" className={ic} />, href: `/hq-x7k4/organizations/${org.id}?tab=orders` },
  ];

  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext={path} />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/fulfillment" className="hover:text-slate-900">Fulfillment</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{org.name}</span></nav>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span aria-hidden="true" className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold ${tone(org.name)}`}>{initials(org.name)}</span>
            <div className="min-w-0">
              <h1 className="font-portal-heading text-[30px] font-extrabold leading-tight tracking-tight text-slate-900">{org.name}</h1>
              <p className="text-sm text-slate-500">{org.code} · Terms: <span className="capitalize">{org.payment_terms}</span></p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold ${live ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700'}`}><span aria-hidden="true" className={`h-2 w-2 rounded-full ${live ? 'bg-emerald-500' : 'bg-sky-500'}`} />{live ? 'Live' : 'In setup'}</span>
            <Link href={`/hq-x7k4/organizations/${org.id}`} className="rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow">Open organization</Link>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08}><OrgDetailTabs tabs={tabs} panels={{ onboarding, agreement }} initial="onboarding" /></Reveal>
    </div>
  );
}
