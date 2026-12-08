import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { portalCopy, isLoginErrorCode, isLoginNoticeCode } from '@/lib/portal/copy';
import { assertPortalEnabled, getPortalUser } from '@/lib/portal/auth';
import { getSupabasePublicConfig } from '@/lib/portal/config';
import { safeRedirectPath } from '@/lib/portal/validation';
import { DEMO_PERSONAS, isDemoMode } from '@/lib/portal/demo/config';
import { SwapLink } from '@/components/portal/auth/swap-link';
import { RememberedEmail } from '@/components/portal/auth/remember-email';
import { GoogleButton } from '@/components/portal/auth/google-button';
import { AUTH_FIELD, AuthShell } from '@/components/portal/auth/auth-shell';
import { PasswordInput, SubmitButton } from '@/components/portal/auth/auth-controls';
import { demoResetAction, demoSignInAction, googleSignInAction, signInAction } from './actions';

export const metadata: Metadata = { title: portalCopy.login.title };

type SearchParams = { next?: string | string[]; error?: string | string[]; notice?: string | string[] };
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Sign-in page: e-mail and password, or Google. No password hints. Already-authenticated visitors go to the portal.
 * The error code comes from the query string but only maps to fixed copy (never echoed), and `next` is re-validated.
 */
export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  assertPortalEnabled();
  if (isDemoMode()) return <DemoLogin searchParams={searchParams} />;
  const configured = getSupabasePublicConfig().ok;
  if (configured && (await getPortalUser())) redirect(safeRedirectPath(first(searchParams.next)));

  const next = safeRedirectPath(first(searchParams.next));
  const rawError = first(searchParams.error);
  const errorCode = !configured ? 'unavailable' : isLoginErrorCode(rawError) ? rawError : null;
  const rawNotice = first(searchParams.notice);
  const noticeCode = isLoginNoticeCode(rawNotice) ? rawNotice : null;
  const t = portalCopy.login;

  return (
    <AuthShell>
      <h1 className="text-center font-portal-heading text-[34px] font-bold leading-tight tracking-tight text-slate-900">Sign in to your account</h1>
      <p className="mt-1 text-center text-[15px] text-slate-500">Access your wholesale operations portal</p>

      {noticeCode && !errorCode && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{t.notices[noticeCode]}</p>}
      {errorCode && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{t.errors[errorCode]}</p>}

      <form action={signInAction} className="mt-8 flex flex-col gap-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <RememberedEmail className={AUTH_FIELD} label={t.email} />
        <label className="relative block">
          <span className="sr-only">{t.password}</span>
          <Lock aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-slate-500" />
          <PasswordInput name="password" autoComplete="current-password" required maxLength={256} placeholder="Enter your password" className={`${AUTH_FIELD} pl-12`} />
        </label>
        <p className="order-2 -mt-1 text-right text-sm"><Link href="/login/forgot" className="font-semibold text-[#0B6F7B] hover:underline">Forgot password?</Link></p>
        <div className="order-4 mt-1"><SubmitButton label={t.submit} disabled={!configured} /></div>
      </form>

      <GoogleButton action={googleSignInAction} label="Sign in with Google" next={next} from="login" disabled={!configured} />
      <p className="mt-7 text-center text-sm text-slate-600">Don&apos;t have an account? <SwapLink href="/signup" className="font-semibold text-[#0B6F7B] hover:underline">Sign up</SwapLink></p>
    </AuthShell>
  );
}

/** Demo mode sign-in (localhost demonstration only; isDemoMode() is false in every production build): pick a demo persona, no password. */
async function DemoLogin({ searchParams }: { searchParams: SearchParams }) {
  const next = safeRedirectPath(first(searchParams.next));
  if (await getPortalUser()) redirect(next);
  const groups = [
    { label: 'Administrator', hint: 'Products, pricing, organizations, orders', people: DEMO_PERSONAS.filter((p) => p.kind === 'admin') },
    { label: 'Customers', hint: 'Browse the catalog at your organization price, cart, checkout, orders', people: DEMO_PERSONAS.filter((p) => p.kind === 'customer') },
  ];
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        <div className="mb-6 text-center">
          <p className="portal-eyebrow mb-2">Wholesale portal demo</p>
          <h1 className="font-portal-heading text-4xl font-bold tracking-tight text-portal-text">{portalCopy.brand.name}</h1>
          <p className="mt-3 text-sm text-portal-muted">Choose who to sign in as. Everything you do is saved on this computer and shown consistently to the customer and the administrator.</p>
        </div>
        <div role="note" className="mb-5 rounded-xl border border-[#FEDF89] bg-portal-warning-soft px-4 py-3 text-sm text-portal-warning">
          Demonstration mode: sample data only. Payments, shipping and integrations are simulated; no real order, charge or shipment is ever created.
        </div>
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.label} className="rounded-2xl border border-portal-border bg-portal-card p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <h2 className="font-portal-heading text-lg font-semibold text-portal-text">{g.label}</h2>
              <p className="mb-3 text-sm text-portal-muted">{g.hint}</p>
              <ul className="space-y-2">
                {g.people.map((p) => (
                  <li key={p.id}>
                    <form action={demoSignInAction} className="flex items-center justify-between gap-3 rounded-xl border border-portal-border px-4 py-3">
                      <input type="hidden" name="persona" value={p.id} />
                      <input type="hidden" name="next" value={next} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-portal-text">{p.name}</span>
                        <span className="block truncate text-xs text-portal-muted">{p.title}</span>
                      </span>
                      <button type="submit" className="portal-btn shrink-0">Sign in</button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <form action={demoResetAction} className="mt-5 text-center">
          <button type="submit" className="text-xs text-portal-muted underline hover:text-portal-text">Reset demo data to the original sample data</button>
        </form>
      </div>
    </main>
  );
}
