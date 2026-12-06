import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { portalCopy, isSignupErrorCode } from '@/lib/portal/copy';
import { assertPortalEnabled, getPortalUser } from '@/lib/portal/auth';
import { getSupabasePublicConfig } from '@/lib/portal/config';
import { PASSWORD_MIN } from '@/lib/portal/applications/schemas';
import { PORTAL_HOME, PORTAL_LOGIN } from '@/lib/portal/paths';
import { signUpAction } from './actions';

export const metadata: Metadata = { title: portalCopy.signup.title };

type SearchParams = { error?: string | string[] };
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const FIELD = 'w-full rounded-lg border border-portal-border bg-white px-3 py-2.5 text-sm text-portal-text outline-none focus:border-portal-accent-strong';
const LABEL = 'mb-1 block text-sm font-medium text-portal-text';

/** Create-account page (public). Signed-in visitors go to the portal. The error code only maps to fixed copy (never echoed). */
export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  assertPortalEnabled();
  const configured = getSupabasePublicConfig().ok;
  if (configured && (await getPortalUser())) redirect(PORTAL_HOME);

  const rawError = first(searchParams.error);
  const errorCode = !configured ? 'unavailable' : isSignupErrorCode(rawError) ? rawError : null;
  const t = portalCopy.signup;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <p className="portal-eyebrow mb-2">{t.eyebrow}</p>
          <h1 className="font-portal-heading text-4xl font-bold tracking-tight text-portal-text">{portalCopy.brand.name}</h1>
        </div>
        <div className="rounded-2xl border border-portal-border bg-portal-card p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-8">
          <h2 className="font-portal-heading text-xl font-semibold text-portal-text">{t.title}</h2>
          <p className="mt-1 text-sm text-portal-muted">{t.description}</p>

          {errorCode && (
            <p role="alert" className="mt-4 rounded-lg border border-[#FECDCA] bg-portal-danger-soft px-3 py-2 text-sm text-portal-danger">
              {t.errors[errorCode]}
            </p>
          )}

          <form action={signUpAction} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="fullName" className={LABEL}>{t.fullName}</label>
              <input id="fullName" name="fullName" type="text" autoComplete="name" required maxLength={120} className={FIELD} />
            </div>
            <div>
              <label htmlFor="email" className={LABEL}>{t.email}</label>
              <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} className={FIELD} />
            </div>
            <div>
              <label htmlFor="password" className={LABEL}>{t.password}</label>
              <input id="password" name="password" type="password" autoComplete="new-password" required minLength={PASSWORD_MIN} maxLength={128} className={FIELD} />
              <p className="mt-1 text-xs text-portal-muted">{t.passwordHint}</p>
            </div>
            <div>
              <label htmlFor="confirm" className={LABEL}>{t.confirm}</label>
              <input id="confirm" name="confirm" type="password" autoComplete="new-password" required maxLength={128} className={FIELD} />
            </div>
            {/* Honeypot: invisible to people, tempting to bots. */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
              <label htmlFor="company_site">Leave this field empty</label>
              <input id="company_site" name="company_site" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            <button type="submit" className="portal-btn w-full" disabled={!configured}>
              {t.submit}
            </button>
          </form>
        </div>
        <p className="mt-5 text-center text-xs text-portal-muted">
          <Link href={PORTAL_LOGIN} className="underline hover:text-portal-text">{t.haveAccount}</Link>
        </p>
      </div>
    </main>
  );
}
