import type { Metadata } from 'next';
import { assertPortalEnabled, requireUser } from '@/lib/portal/auth';
import { PASSWORD_MIN } from '@/lib/portal/applications/schemas';
import { AUTH_FIELD, AUTH_LABEL, AuthShell } from '@/components/portal/auth/auth-shell';
import { PasswordInput, SubmitButton } from '@/components/portal/auth/auth-controls';
import { setPasswordAction } from '../password-actions';

export const metadata: Metadata = { title: 'Choose a new password' };

const ERRORS: Record<string, string> = {
  short: `Use at least ${PASSWORD_MIN} characters.`,
  mismatch: 'The two passwords do not match.',
  same: 'Choose a password you have not been using.',
  weak: 'That password is too easy to guess. Choose a stronger one.',
  failed: 'The password could not be changed. Request a new reset link and try again.',
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: { e?: string } }) {
  assertPortalEnabled();
  await requireUser('/login/reset');
  const error = searchParams.e && Object.prototype.hasOwnProperty.call(ERRORS, searchParams.e) ? ERRORS[searchParams.e] : null;
  return (
    <AuthShell>
      <h1 className="text-center font-portal-heading text-[32px] font-bold tracking-tight text-slate-900">Choose a new password</h1>
      <p className="mt-1 text-center text-[15px] text-slate-500">You will sign in again with it.</p>
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      <form action={setPasswordAction} className="mt-6 space-y-5" noValidate>
        <div>
          <label htmlFor="password" className={AUTH_LABEL}>New password</label>
          <PasswordInput id="password" name="password" autoComplete="new-password" required minLength={PASSWORD_MIN} maxLength={128} className={AUTH_FIELD} />
        </div>
        <div>
          <label htmlFor="confirm" className={AUTH_LABEL}>Repeat it</label>
          <PasswordInput id="confirm" name="confirm" autoComplete="new-password" required maxLength={128} className={AUTH_FIELD} />
        </div>
        <SubmitButton label="Save password" />
      </form>
    </AuthShell>
  );
}
