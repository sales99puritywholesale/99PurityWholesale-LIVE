import 'server-only';
import { sendMail, teamRecipients } from '@/lib/mail/send';
import { accountCreatedCustomer, accountCreatedTeam } from '@/lib/mail/templates';
import { siteOrigin } from '@/lib/portal/site-origin';
import type { createPortalServerClient } from '@/portal/db/server';

const NEW_ACCOUNT_MS = 24 * 60 * 60 * 1000;

/**
 * Sends the "account created" mails (to the person and to the team) once per account, called wherever a session first appears.
 * "New" means the address was confirmed in the last 24 hours, so existing accounts (staff included) are never mailed. A mark on the account stops repeats.
 * Never throws: a mail problem must not break signing in.
 */
export async function welcomeNewAccount(supabase: ReturnType<typeof createPortalServerClient>): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email || !user.email_confirmed_at || user.user_metadata?.portal_welcomed) return;
    if (Date.now() - Date.parse(user.email_confirmed_at) > NEW_ACCOUNT_MS) return;
    const { error } = await supabase.auth.updateUser({ data: { portal_welcomed: true } });
    if (error) return;
    const name = String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? '').trim();
    const method = user.app_metadata?.provider === 'google' ? 'Google' : 'Email and password';
    const origin = siteOrigin();
    await Promise.all([
      sendMail(user.email, accountCreatedCustomer({ name, method }, `${origin}/client`), undefined, 'accounts'),
      sendMail(teamRecipients(), accountCreatedTeam({ name, email: user.email, method }, `${origin}/hq-x7k4/organizations`), user.email),
    ]);
  } catch {
    console.error('[mail] account-created mails were not sent');
  }
}
