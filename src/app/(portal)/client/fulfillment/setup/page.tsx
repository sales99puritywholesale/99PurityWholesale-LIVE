import type { Metadata } from 'next';
import Link from 'next/link';
import { portalCopy } from '@/lib/portal/copy';
import { requireUser } from '@/lib/portal/auth';
import { getMyOrganizations, catalogList } from '@/lib/portal/commerce/server';
import { documentUrl, onboardingGet, type OnboardingState } from '@/lib/portal/onboarding/server';
import { LABEL_TEMPLATES, LABEL_TEMPLATE_LABELS, STEP_COUNT, STORE_METHODS, STORE_METHOD_LABELS, approvedCount, canSubmit, nextCustomerStep, stepDef, stepLabel, viewOf, type StepStatus, type StepView } from '@/lib/portal/onboarding/steps';
import { formatCents } from '@/lib/portal/billing/invoices';
import { messageFor } from '@/lib/portal/commerce/messages';
import { Check as Tick, ChevronDown, Lock } from 'lucide-react';
import { PortalPageHeader } from '@/components/portal/portal-page-header';
import { Flash, NoOrganization, one, type Sp } from '@/components/portal/commerce-ui';
import { Card, Check, Field, Header, INPUT, LINK, Pill, PRIMARY, QUIET, Text, type Tone } from '@/components/portal/client/kit';
import { Reveal } from '@/components/portal/admin/motion';
import { GrowBar } from '@/components/portal/admin/grow-bar';
import { Select } from '@/components/portal/ui/select';
import { FileField } from '@/components/portal/ui/fields';
import { acceptAgreementAction, deleteSkuAction, saveSkuAction, saveStoreAction, selectPackagingAction, submitStepAction, uploadLabelAction } from './actions';

export const metadata: Metadata = { title: portalCopy.client.modules.fulfillment.title };

const TONE: Record<StepView, Tone> = { locked: 'off', todo: 'info', in_progress: 'info', submitted: 'warn', approved: 'good', rejected: 'bad' };
const ITEM_TONE: Record<string, Tone> = { draft: 'off', submitted: 'warn', approved: 'good', rejected: 'bad', verified: 'good' };

export default async function Page({ searchParams }: { searchParams: Sp }) {
  await requireUser('/client/fulfillment/setup');
  const t = portalCopy.client.modules.fulfillment;
  const orgs = await getMyOrganizations();
  const org = orgs.find((o) => o.id === one(searchParams.org)) ?? orgs[0];
  if (!org) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <NoOrganization />
      </>
    );
  }
  const res = await onboardingGet(org.id);
  if (!res.ok) {
    return (
      <>
        <PortalPageHeader area="client" title={t.title} description={t.description} />
        <Flash sp={searchParams} stepUpNext="/client" />
        <p role="alert" className="text-sm text-rose-600">{messageFor(res.code)}</p>
      </>
    );
  }
  const { state, can_edit: canEdit } = res.data;
  const statuses = Object.fromEntries(state.steps.map((s) => [s.step_no, s.status as StepStatus])) as Record<number, StepStatus>;
  const done = approvedCount(statuses);
  const next = nextCustomerStep(statuses);
  const catalog = canEdit ? await catalogList(org.id) : null;
  const variants = catalog && catalog.ok ? catalog.data.items.flatMap((i) => i.variants.map((v) => ({ id: v.variant_id, label: `${i.name} ${v.spec}`.trim(), sku: v.sku }))) : [];
  const urls = new Map<string, string>();
  const paths = [...state.labels.map((l) => l.storage_path), ...(state.agreement ? [state.agreement.offered_document.storage_path, ...(state.agreement.signed_document ? [state.agreement.signed_document.storage_path] : [])] : [])];
  await Promise.all(paths.map(async (p) => { const u = await documentUrl(p); if (u) urls.set(p, u); }));
  const hidden = <input type="hidden" name="organizationId" value={org.id} />;
  const submitButton = (no: number, label: string) => (
    <form action={submitStepAction} className="mt-4">
      {hidden}
      <input type="hidden" name="stepNo" value={no} />
      <button type="submit" className={PRIMARY}>{label}</button>
    </form>
  );
  const link = (path: string, name: string) => (urls.get(path) ? <a className={LINK} href={urls.get(path)} target="_blank" rel="noopener noreferrer">{name}</a> : <span>{name}</span>);

  const body = (no: number, view: StepView, s: OnboardingState['steps'][number]) => {
    const open = canEdit && canSubmit(no, statuses);
    if (view === 'locked') {
      const missing = (stepDef(no)?.dependsOn ?? []).filter((d) => statuses[d] !== 'approved').map((d) => stepDef(d)?.title).join(', ');
      return <p className="text-sm text-slate-500">Finish first: {missing}.</p>;
    }
    const note = s.status === 'rejected' ? (
      <p role="alert" className="mb-3 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
        Needs changes{s.review_reason ? `: ${s.review_reason}` : ''}{s.review_instructions ? ` ${s.review_instructions}` : ''}
      </p>
    ) : null;
    const waiting = view === 'submitted' ? <p className="text-sm text-slate-500">Submitted and waiting for review by our team.</p> : null;
    switch (no) {
      case 1:
        return (
          <>
            {note}{waiting}
            <ul className="divide-y divide-slate-100 text-sm">
              {state.mappings.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                  <span className="text-slate-800">{m.product_name} {m.spec} <span className="rounded bg-slate-100 px-1.5 py-0.5 font-portal-mono text-xs text-slate-600">{m.external_sku}</span> <span className="text-xs text-slate-500">x{m.units_per_pack} per pack, internal {m.internal_sku}</span>{m.review_reason ? <span className="block text-xs text-rose-600">{m.review_reason}</span> : null}</span>
                  <span className="inline-flex items-center gap-2">
                    <Pill tone={ITEM_TONE[m.status] ?? 'off'}>{m.status}</Pill>
                    {canEdit && (m.status === 'draft' || m.status === 'rejected') && (
                      <form action={deleteSkuAction}>{hidden}<input type="hidden" name="id" value={m.id} /><button className={QUIET} type="submit">Remove</button></form>
                    )}
                  </span>
                </li>
              ))}
              {state.mappings.length === 0 && <li className="py-2.5 text-slate-500">No products yet.</li>}
            </ul>
            {open && (
              <>
                <form action={saveSkuAction} className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  {hidden}
                  <Field label="Product source">
                    <Select name="source" className={INPUT} defaultValue="catalog">
                      <option value="catalog">From our catalog</option>
                      <option value="private">My own product</option>
                    </Select>
                  </Field>
                  <Field label="Catalog product (if from our catalog)">
                    <Select name="variantId" className={INPUT} defaultValue="">
                      <option value="">Choose...</option>
                      {variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
                    </Select>
                  </Field>
                  <Field label="Product name (own product only)"><Text name="productName" maxLength={160} /></Field>
                  <Field label="Specification (own product only)"><Text name="spec" maxLength={120} /></Field>
                  <Field label="Your SKU"><Text name="externalSku" required maxLength={64} /></Field>
                  <Field label="Units per pack"><Text name="unitsPerPack" required inputMode="numeric" defaultValue="1" /></Field>
                  <Field label="Barcode (optional, 8 to 14 digits)"><Text name="barcode" inputMode="numeric" /></Field>
                  <Field label="Weight in grams (optional)"><Text name="weightGrams" inputMode="numeric" /></Field>
                  <div className="sm:col-span-2"><button type="submit" className={QUIET}>Add product</button></div>
                </form>
                {state.mappings.length > 0 && submitButton(1, 'Submit products for review')}
              </>
            )}
          </>
        );
      case 2:
        return (
          <>
            {note}{waiting}
            <ul className="divide-y divide-slate-100 text-sm">
              {state.labels.map((l) => {
                const m = state.mappings.find((x) => x.id === l.sku_mapping_id);
                return (
                  <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <span className="text-slate-800">{m?.product_name} {m?.spec} ({LABEL_TEMPLATE_LABELS[l.template]}): {link(l.storage_path, l.file_name)}{l.review_reason ? <span className="block text-xs text-rose-600">{l.review_reason}</span> : null}</span>
                    <Pill tone={ITEM_TONE[l.status] ?? 'off'}>{l.status}</Pill>
                  </li>
                );
              })}
              {state.labels.length === 0 && <li className="py-2.5 text-slate-500">No label artwork yet.</li>}
            </ul>
            {open && (
              <>
                <form action={uploadLabelAction} encType="multipart/form-data" className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  {hidden}
                  <Field label="Product">
                    <Select name="skuMappingId" required className={INPUT}>
                      {state.mappings.filter((m) => m.status === 'approved').map((m) => <option key={m.id} value={m.id}>{`${m.product_name ?? ''} ${m.spec ?? ''} (${m.external_sku})`}</option>)}
                    </Select>
                  </Field>
                  <Field label="Label template">
                    <Select name="template" className={INPUT}>{LABEL_TEMPLATES.map((x) => <option key={x} value={x}>{LABEL_TEMPLATE_LABELS[x]}</option>)}</Select>
                  </Field>
                  <div className="sm:col-span-2"><div><span className="mb-1 block text-xs font-semibold text-slate-600">Artwork file (PDF, PNG or JPEG, up to 10 MB)</span><FileField name="file" required accept="application/pdf,image/png,image/jpeg" /></div></div>
                  <div className="sm:col-span-2"><button type="submit" className={QUIET}>Upload label</button></div>
                </form>
                {state.labels.length > 0 && submitButton(2, 'Submit labels for review')}
              </>
            )}
          </>
        );
      case 3:
        return (
          <>
            {note}{waiting}
            {open ? (
              <form action={selectPackagingAction} className="grid gap-3 sm:grid-cols-2">
                {hidden}
                <Field label="Packaging">
                  <Select name="optionId" className={INPUT} defaultValue={state.packaging.selection?.option_id}>
                    {state.packaging.options.map((o) => <option key={o.id} value={o.id}>{`${o.name}${o.fee_cents > 0 ? ` (${formatCents(o.fee_cents)})` : ''}`}</option>)}
                  </Select>
                </Field>
                <Field label="Notes (optional)"><Text name="notes" maxLength={300} defaultValue={state.packaging.selection?.notes ?? ''} /></Field>
                <div className="sm:col-span-2"><button type="submit" className={QUIET}>Save packaging</button></div>
              </form>
            ) : (
              <p className="text-sm text-slate-800">{state.packaging.options.find((o) => o.id === state.packaging.selection?.option_id)?.name ?? 'No packaging selected.'}</p>
            )}
            {open && state.packaging.selection && submitButton(3, 'Submit packaging for review')}
          </>
        );
      case 4:
        return (
          <>
            {note}{waiting}
            {state.store && <p className="mb-3 text-sm text-slate-800">{STORE_METHOD_LABELS[state.store.method]} {state.store.store_url ?? ''} <Pill tone={ITEM_TONE[state.store.status] ?? 'off'}>{state.store.status}</Pill></p>}
            {open && (
              <>
                <form action={saveStoreAction} className="grid gap-3 sm:grid-cols-2">
                  {hidden}
                  <Field label="How do you send orders?">
                    <Select name="method" className={INPUT} defaultValue={state.store?.method ?? 'api'}>{STORE_METHODS.map((m) => <option key={m} value={m}>{STORE_METHOD_LABELS[m]}</option>)}</Select>
                  </Field>
                  <Field label="Store URL (https, not needed for manual)"><Text name="storeUrl" type="url" maxLength={300} defaultValue={state.store?.store_url ?? ''} /></Field>
                  <Field label="Webhook URL for status updates (https, optional)"><Text name="webhookUrl" type="url" maxLength={300} defaultValue={state.store?.webhook_url ?? ''} /></Field>
                  <Field label="Notes (optional)"><Text name="notes" maxLength={500} defaultValue={state.store?.notes ?? ''} /></Field>
                  <div className="sm:col-span-2"><button type="submit" className={QUIET}>Save connection</button></div>
                </form>
                {state.store && submitButton(4, 'Submit store connection for review')}
              </>
            )}
          </>
        );
      case 5:
        return (
          <>
            {note}{waiting}
            <p className="text-sm text-slate-500">Create a test API key in <Link className={LINK} href={`/client/api-keys?org=${org.id}`}>API Keys</Link> and send a sandbox order. Sandbox orders never ship or charge anything.</p>
            <p className="mt-2 text-sm text-slate-800">{state.test_order_ready ? 'A valid sandbox order was received.' : 'No sandbox order received yet.'}</p>
            {open && state.test_order_ready && submitButton(5, 'Submit test order for review')}
          </>
        );
      case 6:
        return (
          <>
            {view === 'todo' || view === 'in_progress' || view === 'rejected' ? <p className="mb-3 text-sm text-slate-500">Waiting on 99 Purity: our team reviews the signed agreement and the paid setup invoice.</p> : null}
            {note}
            {!state.agreement ? <p className="text-sm text-slate-500">Your account manager will send the agreement here.</p> : (
              <div className="space-y-3 text-sm text-slate-800">
                <p>Agreement: {link(state.agreement.offered_document.storage_path, state.agreement.offered_document.file_name)} <Pill tone={state.agreement.status === 'signed' ? 'good' : 'warn'}>{state.agreement.status === 'signed' ? 'Signed' : 'Waiting for your signature'}</Pill></p>
                {state.agreement.status === 'signed' ? (
                  <p className="text-xs text-slate-500">Signed by {state.agreement.signer_name}, {state.agreement.signer_title}{state.agreement.signed_document ? <> ({link(state.agreement.signed_document.storage_path, 'signed copy')})</> : null}.</p>
                ) : canEdit ? (
                  <form action={acceptAgreementAction} encType="multipart/form-data" className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                    {hidden}
                    <Field label="Your full name"><Text name="signerName" required maxLength={120} /></Field>
                    <Field label="Your title"><Text name="signerTitle" required maxLength={120} /></Field>
                    <div className="sm:col-span-2"><div><span className="mb-1 block text-xs font-semibold text-slate-600">Signed copy (optional, PDF, PNG or JPEG)</span><FileField name="file" accept="application/pdf,image/png,image/jpeg" /></div></div>
                    <div className="sm:col-span-2"><Check name="accept" required>I accept this agreement on behalf of {org.name}.</Check></div>
                    <div className="sm:col-span-2"><button type="submit" className={QUIET}>Sign agreement</button></div>
                  </form>
                ) : null}
              </div>
            )}
            {state.setup_invoice && (
              <p className="mt-3 text-sm text-slate-800">
                Setup invoice <Link className={LINK} href={`/client/purchases/${state.setup_invoice.invoice_id}?org=${org.id}`}>{state.setup_invoice.invoice_number}</Link>: {formatCents(state.setup_invoice.total_cents)}{' '}
                <Pill tone={state.setup_invoice.status === 'paid' ? 'good' : 'warn'}>{state.setup_invoice.status === 'paid' ? 'Paid' : 'Unpaid'}</Pill>
              </p>
            )}
          </>
        );
      case 7:
        return (
          <>
            {note}{waiting}
            {!state.funding ? <p className="text-sm text-slate-500">Our team will set your funding requirement after the agreement is signed.</p> : (
              <p className="text-sm text-slate-800">
                {state.funding.type === 'waived' ? 'No funding is required.' : state.funding.type === 'credit_terms' ? 'You have credit terms.' : <>Fund {formatCents(state.funding.amount_cents)} by invoice{state.funding.invoice_id ? <> <Link className={LINK} href={`/client/purchases/${state.funding.invoice_id}?org=${org.id}`}>{state.funding.invoice_number}</Link></> : null}.</>}{' '}
                <Pill tone={state.funding.met ? 'good' : 'warn'}>{state.funding.met ? 'Met' : 'Not met yet'}</Pill>
              </p>
            )}
            {open && state.funding && (
              <form action={submitStepAction} className="mt-4 space-y-3">
                {hidden}
                <input type="hidden" name="stepNo" value="7" />
                <div className="sm:col-span-2"><Check name="acknowledge" required>I understand the funding terms. Payments are confirmed by 99 Purity before this step is approved.</Check></div>
                <button type="submit" className={PRIMARY}>Submit for review</button>
              </form>
            )}
          </>
        );
      case 8:
        return (
          <>
            {note}{waiting}
            {open && (
              <form action={submitStepAction} className="grid gap-3 sm:grid-cols-2">
                {hidden}
                <input type="hidden" name="stepNo" value="8" />
                <Field label="Main contact name"><Text name="contactName" required maxLength={120} /></Field>
                <Field label="Main contact email"><Text name="contactEmail" type="email" required maxLength={254} /></Field>
                <Field label="Main contact phone (optional)"><Text name="contactPhone" maxLength={40} /></Field>
                <span />
                <Field label="Escalation contact name"><Text name="escalationName" required maxLength={120} /></Field>
                <Field label="Escalation contact email"><Text name="escalationEmail" type="email" required maxLength={254} /></Field>
                <Field label="Return address: name"><Text name="raName" required maxLength={120} /></Field>
                <Field label="Address line 1"><Text name="raLine1" required maxLength={160} /></Field>
                <Field label="Address line 2 (optional)"><Text name="raLine2" maxLength={160} /></Field>
                <Field label="City"><Text name="raCity" required maxLength={80} /></Field>
                <Field label="State or region"><Text name="raRegion" required maxLength={80} /></Field>
                <Field label="Postal code"><Text name="raPostal" required maxLength={20} /></Field>
                <Field label="Country (2 letters)"><Text name="raCountry" required minLength={2} maxLength={2} defaultValue="US" /></Field>
                <div className="space-y-2 text-sm sm:col-span-2">
                  <div className="sm:col-span-2"><Check name="cAccurate" required>The information above is accurate.</Check></div>
                  <div className="sm:col-span-2"><Check name="cLabels" required>My approved labels are final.</Check></div>
                  <div className="sm:col-span-2"><Check name="cTerms" required>I accept the fulfillment terms.</Check></div>
                </div>
                <div className="sm:col-span-2"><button type="submit" className={PRIMARY}>Request launch review</button></div>
              </form>
            )}
          </>
        );
      default:
        return <p className="text-sm text-slate-500">{state.instance.status === 'live' ? 'You are live.' : 'Waiting on 99 Purity to go live once every step is approved.'}</p>;
    }
  };

  // the step the customer has to act on is open; the others fold away
  const openStep = state.steps.find((x) => x.status === 'rejected')?.step_no ?? next?.no;
  return (
    <div className="space-y-5">
      <Header title={t.title} description={`${t.description} Organization: ${org.name}.`} />
      <Flash sp={searchParams} stepUpNext="/client" />
      <Card delay={0.04}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-slate-600"><span className="font-portal-heading text-2xl font-extrabold text-slate-900">{done} of {STEP_COUNT}</span> steps done</p>
          <p className="text-sm font-semibold text-cyan-700">{state.instance.status === 'live' ? 'You are live.' : next ? `Next: ${next.title}.` : 'Everything on your side is submitted.'}</p>
        </div>
        <div className="mt-3 flex"><GrowBar percent={(done / STEP_COUNT) * 100} label="Setup progress" /></div>
        {!canEdit && <p className="mt-3 text-sm text-slate-500">{state.started ? 'Only an organization owner can change this setup. You can follow its progress here.' : 'An organization owner has not started the setup yet.'}</p>}
      </Card>
      <ol className="space-y-3">
        {state.steps.map((s, i) => {
          const def = stepDef(s.step_no);
          if (!def) return null;
          const view = viewOf(s.step_no, statuses);
          return (
            <li key={s.step_no}>
              <Reveal delay={0.05 + i * 0.03}>
                <details open={s.step_no === openStep} className="group rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]">
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${view === 'approved' ? 'bg-emerald-500 text-white' : view === 'locked' ? 'bg-slate-100 text-slate-400' : 'bg-cyan-50 text-cyan-700 ring-2 ring-cyan-200'}`}>
                      {view === 'approved' ? <Tick aria-hidden="true" className="h-4 w-4" /> : view === 'locked' ? <Lock aria-hidden="true" className="h-4 w-4" /> : s.step_no}
                    </span>
                    <h2 className="min-w-0 flex-1 font-portal-heading text-lg font-bold text-slate-900">{s.title}</h2>
                    <Pill tone={TONE[view]}>{stepLabel(def, view)}</Pill>
                    <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-slate-100 p-5">{body(s.step_no, view, s)}</div>
                </details>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
