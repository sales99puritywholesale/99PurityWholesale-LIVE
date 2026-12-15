import { Suspense } from 'react';
import { openAccountAction } from '@/app/(portal)/client/open-account-actions';
import { ATTESTATION_TEXT, ATTESTATION_TITLE } from '@/lib/portal/applications/schemas';
import { ApplicationFlash } from '../application-flash';
import { PhoneField } from '../phone-field';
import { Card, Check, Field, Header, PRIMARY, Text } from './kit';

/** Shown once to a signed-in person who has no customer account yet: a name and the research-use confirmation, then they can order. */
export function OpenAccount({ name, phone }: { name: string; phone?: string }) {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Suspense fallback={null}><ApplicationFlash /></Suspense>
      <Header title="Start ordering" description="One step and your account is ready. No approval needed." />
      <Card>
        <form action={openAccountAction} className="space-y-4">
          <Field label="Business name (or your own name)"><Text name="name" required maxLength={200} defaultValue={name} autoComplete="organization" /></Field>
          <Field label="Mobile number"><PhoneField {...(phone ? { defaultValue: phone } : {})} /></Field>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-700">{ATTESTATION_TITLE}</p>
            <p className="mb-3 mt-1 text-xs text-slate-500">{ATTESTATION_TEXT}</p>
            <Check name="attest" required>I confirm the statements above.</Check>
          </div>
          <button type="submit" className={`${PRIMARY} w-full`}>Open my account</button>
        </form>
      </Card>
    </div>
  );
}
