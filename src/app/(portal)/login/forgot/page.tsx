import type { Metadata } from 'next';
import Link from 'next/link';
import { assertPortalEnabled } from '@/lib/portal/auth';
import { PORTAL_LOGIN } from '@/lib/portal/paths';
import { AUTH_FIELD, AUTH_LABEL, AuthShell } from '@/components/portal/auth/auth-shell';
import { SubmitButton } from '@/components/portal/auth/auth-controls';
import { requestPasswordResetAction } from '../password-actions';

export const metadata: Metadata = { title: 'Forgot password' };

const ERRORS: Record<string, string> = {
  invalid: 'Enter a valid email address.',
  rate_limited: 'Too many requests. Please wait a few minutes and try again.',
  expired: 'That reset link has expired. Request a new one.',
  unavailable: 'Password reset is temporarily unavailable. Please try again later.',
};

export default function ForgotPasswordPage({ searchParams }: { searchParams: { e?: string; sent?: string } }) {
  assertPortalEnabled();
  const error = searchParams.e && Object.prototype.hasOwnProperty.call(ERRORS, searchParams.e) ? ERRORS[searchParams.e] : null;
  return (
    <AuthShell>
      <h1 className="text-center font-portal-heading text-[32px] font-bold tracking-tight text-slate-900">Reset your password</h1>
      <p className="mt-1 text-center text-[15px] text-slate-500">We will email you a link to choose a new one.</p>
      {searchParams.sent === '1' && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">If that address has an account, a reset link is on its way. Open it in this same browser.</p>}
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <form action={requestPasswordResetAction} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="email" className={AUTH_LABEL}>Email address</label>
          <input id="email" name="email" type="email" autoComplete="username" inputMode="email" required maxLength={254} className={AUTH_FIELD} />
        </div>
        <SubmitButton label="Send reset link" />
      </form>
      <p className="mt-6 text-center text-sm"><Link href={PORTAL_LOGIN} className="font-semibold text-[#0B6F7B] hover:underline">Back to sign in</Link></p>
    </AuthShell>
  );
}
