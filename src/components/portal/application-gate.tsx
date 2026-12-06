import { Suspense } from 'react';
import { BUSINESS_TYPES, VOLUME_TIERS, CONTACT_METHODS, ATTESTATION_TITLE, ATTESTATION_TEXT } from '@/lib/portal/applications/schemas';
import type { MyApplicationState } from '@/lib/portal/applications/server';
import { submitApplicationAction } from '@/app/(portal)/client/application-actions';
import { PortalCard } from './portal-card';
import { PortalPageHeader } from './portal-page-header';
import { PortalStatusPill } from './portal-status';
import { ApplicationFlash } from './application-flash';
import { Field, INPUT } from './commerce-ui';

type Application = NonNullable<MyApplicationState['application']>;

/**
 * Shown INSTEAD of the customer portal to a signed-in person who belongs to no organization yet. It shows the application form, or the status of the one they sent.
 * Approval is done by staff in the operations portal; once approved the person becomes the owner of a new organization and sees the full portal on the next page load.
 */
export function ApplicationGate({ application }: { application: Application | null }) {
  const open = application?.status === 'new';
  return (
    <>
      <PortalPageHeader area="client" title="Wholesale application" description="Tell us about your business. Our team reviews every application before an account is opened." />
      <Suspense fallback={null}><ApplicationFlash /></Suspense>
      {open && application && (
        <PortalCard title="Your application is being reviewed" actions={<PortalStatusPill label="Under review" tone="info" />}>
          <p className="text-sm text-portal-text">
            We received the application for <strong>{application.company_name}</strong> on {application.created_at.slice(0, 10)}. We will e-mail you when it has been reviewed. You can close this page.
          </p>
        </PortalCard>
      )}
      {application?.status === 'rejected' && (
        <PortalCard title="Your last application was not approved" actions={<PortalStatusPill label="Not approved" tone="danger" />} className="mb-4">
          <p className="text-sm text-portal-text">
            {application.review_note ? <>Note from our team: {application.review_note}</> : 'Please contact us if you would like to know more. You may apply again below.'}
          </p>
        </PortalCard>
      )}
      {!open && (
        <PortalCard title="Apply for a wholesale account">
          <form action={submitApplicationAction} className="grid gap-3 sm:grid-cols-2">
            <Field label="Company name"><input name="company" required maxLength={200} className={INPUT} autoComplete="organization" /></Field>
            <Field label="Contact name"><input name="contactName" required maxLength={120} className={INPUT} autoComplete="name" /></Field>
            <Field label="Phone (optional)"><input name="phone" maxLength={40} className={INPUT} autoComplete="tel" /></Field>
            <Field label="Website (optional)"><input name="website" maxLength={200} className={INPUT} autoComplete="url" placeholder="https://" /></Field>
            <Field label="Business type">
              <select name="businessType" required defaultValue="" className={INPUT}>
                <option value="" disabled>Select…</option>
                {BUSINESS_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </Field>
            <Field label="State"><input name="state" required maxLength={80} className={INPUT} autoComplete="address-level1" /></Field>
            <Field label="Expected monthly volume">
              <select name="monthlyVolume" required defaultValue="" className={INPUT}>
                <option value="" disabled>Select…</option>
                {VOLUME_TIERS.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>
            <Field label="Preferred contact method (optional)">
              <select name="contactMethod" defaultValue="" className={INPUT}>
                <option value="">No preference</option>
                {CONTACT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2"><Field label="Products of interest"><textarea name="products" required maxLength={500} rows={3} className={INPUT} /></Field></div>
            <div className="sm:col-span-2"><Field label="Anything else we should know (optional)"><textarea name="notes" maxLength={800} rows={3} className={INPUT} /></Field></div>
            {/* Honeypot: invisible to people, tempting to bots. */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
              <label htmlFor="company_site">Leave this field empty</label>
              <input id="company_site" name="company_site" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <fieldset className="rounded-lg border border-portal-border bg-portal-canvas p-3 sm:col-span-2">
              <legend className="px-1 text-xs font-semibold text-portal-text">{ATTESTATION_TITLE}</legend>
              <p className="text-xs text-portal-muted">{ATTESTATION_TEXT}</p>
              <label className="mt-2 flex items-start gap-2 text-sm text-portal-text">
                <input type="checkbox" name="attest" required className="mt-1" /> I confirm the statements above.
              </label>
            </fieldset>
            <div className="sm:col-span-2"><button type="submit" className="portal-btn">Submit application</button></div>
          </form>
        </PortalCard>
      )}
    </>
  );
}
