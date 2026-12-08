'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createPortalServerClient } from '@/portal/db/server';
import { assertPortalEnabled } from '@/lib/portal/auth';
import { getSupabasePublicConfig } from '@/lib/portal/config';
import { PASSWORD_MIN } from '@/lib/portal/applications/schemas';
import { PORTAL_LOGIN, PORTAL_RESET } from '@/lib/portal/paths';
import { siteOrigin } from '@/lib/portal/site-origin';

/** Asks the auth provider to e-mail a reset link. The answer is the same whether or not the address has an account. */
export async function requestPasswordResetAction(f: FormData): Promise<void> {
  assertPortalEnabled();
  const email = z.string().trim().email().max(254).safeParse(f.get('email'));
  if (!email.success) redirect('/login/forgot?e=invalid');
  const origin = siteOrigin();
  if (!getSupabasePublicConfig().ok || !origin) redirect('/login/forgot?e=unavailable');
  const { error } = await createPortalServerClient().auth.resetPasswordForEmail(email.data, { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(PORTAL_RESET)}` });
  if (error?.status === 429) redirect('/login/forgot?e=rate_limited');
  redirect('/login/forgot?sent=1');
}

/** Sets a new password for the session the reset link created, then ends every session of the account. */
export async function setPasswordAction(f: FormData): Promise<void> {
  assertPortalEnabled();
  const password = String(f.get('password') ?? '');
  if (password.length < PASSWORD_MIN || password.length > 128) redirect(`${PORTAL_RESET}?e=short`);
  if (password !== String(f.get('confirm') ?? '')) redirect(`${PORTAL_RESET}?e=mismatch`);
  const supabase = createPortalServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login/forgot?e=expired');
  const { error } = await supabase.auth.updateUser({ password });
  // an account with an authenticator must pass it before the password can change
  if (error?.code === 'insufficient_aal') redirect(`/login/mfa?next=${encodeURIComponent(PORTAL_RESET)}`);
  if (error) redirect(`${PORTAL_RESET}?e=${error.code === 'same_password' ? 'same' : error.code === 'weak_password' ? 'weak' : 'failed'}`);
  await supabase.auth.signOut();
  redirect(`${PORTAL_LOGIN}?notice=password_changed`);
}
