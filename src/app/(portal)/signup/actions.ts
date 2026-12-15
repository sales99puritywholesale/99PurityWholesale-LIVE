'use server';

import { redirect } from 'next/navigation';
import { siteOrigin } from '@/lib/portal/site-origin';
import { welcomeNewAccount } from '@/lib/portal/welcome';
import { createPortalServerClient } from '@/portal/db/server';
import { assertPortalEnabled } from '@/lib/portal/auth';
import { getSupabasePublicConfig } from '@/lib/portal/config';
import { signupSchema } from '@/lib/portal/applications/schemas';
import type { SignupErrorCode } from '@/lib/portal/copy';
import { PORTAL_HOME, PORTAL_LOGIN, PORTAL_SIGNUP } from '@/lib/portal/paths';

function back(code: SignupErrorCode): never {
  redirect(`${PORTAL_SIGNUP}?error=${code}`);
}

/**
 * Self-service account creation (Supabase Auth sign-up). Server Action, so Next.js enforces same-origin.
 * - Input is validated with zod. A hidden honeypot field turns away the simplest bots (they are told it worked, so they learn nothing).
 * - Whether the address is already registered is never revealed: the visitor always sees "check your inbox".
 * - No approval: after confirming the e-mail the person opens their own customer account on first sign-in (rpc_my_account_open).
 * - Volume limits come from Supabase Auth (e-mail confirmation, rate limits); a CAPTCHA and a wider limit are P10 items.
 */
export async function signUpAction(formData: FormData): Promise<void> {
  assertPortalEnabled();
  if (!getSupabasePublicConfig().ok) back('unavailable');
  if (String(formData.get('company_site') ?? '').trim() !== '') redirect(`${PORTAL_LOGIN}?notice=check_email`);

  const parsed = signupSchema.safeParse({
    fullName: formData.get('fullName'), phone: String(formData.get('phone') ?? ''), email: formData.get('email'), password: formData.get('password'), confirm: formData.get('confirm'),
  });
  if (!parsed.success) {
    const paths = parsed.error.issues.map((i) => i.path[0]);
    back(paths.includes('confirm') ? 'password_mismatch' : paths.includes('password') ? 'password_weak' : paths.includes('phone') ? 'phone_invalid' : 'invalid_input');
  }

  const origin = siteOrigin();
  const supabase = createPortalServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName, phone: parsed.data.phone }, ...(origin ? { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(PORTAL_HOME)}` } : {}) },
  });
  if (error) {
    if (error.status === 429) back('rate_limited');
    if (error.code === 'weak_password') back('password_weak');
    back('failed');
  }
  // E-mail confirmation off (local testing): Supabase returns a session straight away.
  if (data.session) {
    await welcomeNewAccount(supabase);
    redirect(PORTAL_HOME);
  }
  redirect(`${PORTAL_LOGIN}?notice=check_email`);
}
