'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createPortalServerClient } from '@/portal/db/server';
import { assertPortalEnabled } from '@/lib/portal/auth';
import { getSupabasePublicConfig } from '@/lib/portal/config';
import { signupSchema } from '@/lib/portal/applications/schemas';
import type { SignupErrorCode } from '@/lib/portal/copy';
import { PORTAL_HOME, PORTAL_LOGIN, PORTAL_SIGNUP } from '@/lib/portal/paths';

function back(code: SignupErrorCode): never {
  redirect(`${PORTAL_SIGNUP}?error=${code}`);
}

/** The address of THIS deployment, used for the e-mail confirmation link (Supabase only honours addresses on its own allow-list). */
function siteOrigin(): string {
  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) {
    const proto = h.get('x-forwarded-proto') === 'http' || /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? 'http' : 'https';
    return `${proto}://${host}`;
  }
  return '';
}

/**
 * Self-service account creation (Supabase Auth sign-up). Server Action, so Next.js enforces same-origin.
 * - Input is validated with zod. A hidden honeypot field turns away the simplest bots (they are told it worked, so they learn nothing).
 * - Whether the address is already registered is never revealed: the visitor always sees "check your inbox".
 * - The account has NO access to anything until staff approve a wholesale application: a new user belongs to no organization, and every database function checks that.
 * - Volume limits come from Supabase Auth (e-mail confirmation, rate limits); a CAPTCHA and a wider limit are P10 items.
 */
export async function signUpAction(formData: FormData): Promise<void> {
  assertPortalEnabled();
  if (!getSupabasePublicConfig().ok) back('unavailable');
  if (String(formData.get('company_site') ?? '').trim() !== '') redirect(`${PORTAL_LOGIN}?notice=check_email`);

  const parsed = signupSchema.safeParse({
    fullName: formData.get('fullName'), email: formData.get('email'), password: formData.get('password'), confirm: formData.get('confirm'),
  });
  if (!parsed.success) {
    const paths = parsed.error.issues.map((i) => i.path[0]);
    back(paths.includes('confirm') ? 'password_mismatch' : paths.includes('password') ? 'password_weak' : 'invalid_input');
  }

  const origin = siteOrigin();
  const supabase = createPortalServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName }, ...(origin ? { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(PORTAL_HOME)}` } : {}) },
  });
  if (error) {
    if (error.status === 429) back('rate_limited');
    if (error.code === 'weak_password') back('password_weak');
    back('failed');
  }
  // E-mail confirmation off (local testing): Supabase returns a session straight away.
  if (data.session) redirect(PORTAL_HOME);
  redirect(`${PORTAL_LOGIN}?notice=check_email`);
}
