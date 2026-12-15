import type { Metadata } from 'next';
import { SwapLink } from '@/components/portal/auth/swap-link';
import { redirect } from 'next/navigation';
import { portalCopy, isSignupErrorCode } from '@/lib/portal/copy';
import { assertPortalEnabled, getPortalUser } from '@/lib/portal/auth';
import { getSupabasePublicConfig } from '@/lib/portal/config';
import { PASSWORD_MIN } from '@/lib/portal/applications/schemas';
import { PORTAL_HOME, PORTAL_LOGIN } from '@/lib/portal/paths';
import { AUTH_FIELD, AUTH_LABEL, AuthShell } from '@/components/portal/auth/auth-shell';
import { PasswordInput, SubmitButton } from '@/components/portal/auth/auth-controls';
import { PhoneField } from '@/components/portal/phone-field';
import { GoogleButton } from '@/components/portal/auth/google-button';
import { googleSignInAction } from '../login/actions';
import { signUpAction } from './actions';

export const metadata: Metadata = { title: portalCopy.signup.title };

type SearchParams = { error?: string | string[] };
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
/** Create-account page (public). Signed-in visitors go to the portal. The error code only maps to fixed copy (never echoed). */
export default async function SignupPage({ searchParams }: { searchParams: SearchParams }) {
  assertPortalEnabled();
  const configured = getSupabasePublicConfig().ok;
  if (configured && (await getPortalUser())) redirect(PORTAL_HOME);

  const rawError = first(searchParams.error);
  const errorCode = !configured ? 'unavailable' : isSignupErrorCode(rawError) ? rawError : null;
  const t = portalCopy.signup;

  return (
    <AuthShell>
      <p className="portal-eyebrow mb-2">{t.eyebrow}</p>
      <h1 className="font-portal-heading text-[36px] font-bold leading-tight tracking-tight text-slate-900">{t.title}</h1>
      <p className="mt-1 text-[15px] text-slate-500">{t.description}</p>

      {errorCode && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{t.errors[errorCode]}</p>}

      <form action={signUpAction} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="fullName" className={AUTH_LABEL}>{t.fullName}</label>
          <input id="fullName" name="fullName" type="text" autoComplete="name" required maxLength={120} className={AUTH_FIELD} />
        </div>
        <div>
          <label htmlFor="phone" className={AUTH_LABEL}>{t.phone}</label>
          <PhoneField id="phone" className="h-[52px]" />
        </div>
        <div>
          <label htmlFor="email" className={AUTH_LABEL}>{t.email}</label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} className={AUTH_FIELD} />
        </div>
        <div>
          <label htmlFor="password" className={AUTH_LABEL}>{t.password}</label>
          <PasswordInput id="password" name="password" autoComplete="new-password" required minLength={PASSWORD_MIN} maxLength={128} className={AUTH_FIELD} />
          <p className="mt-1 text-xs text-slate-500">{t.passwordHint}</p>
        </div>
        <div>
          <label htmlFor="confirm" className={AUTH_LABEL}>{t.confirm}</label>
          <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required maxLength={128} className={AUTH_FIELD} />
        </div>
        {/* Honeypot: invisible to people, tempting to bots. */}
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
          <label htmlFor="company_site">Leave this field empty</label>
          <input id="company_site" name="company_site" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <SubmitButton label={t.submit} disabled={!configured} />
      </form>
      <GoogleButton action={googleSignInAction} label="Sign up with Google" next={PORTAL_HOME} from="signup" disabled={!configured} />
      <p className="mt-6 text-center text-sm text-slate-500">
        <SwapLink href={PORTAL_LOGIN} className="font-semibold text-[#0B6F7B] hover:underline">{t.haveAccount}</SwapLink>
      </p>
    </AuthShell>
  );
}
