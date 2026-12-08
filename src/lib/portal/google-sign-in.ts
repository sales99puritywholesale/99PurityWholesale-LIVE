import 'server-only';
import { getSupabasePublicConfig } from '@/lib/portal/config';

/** True only when Google is switched on in the auth provider, so the button is never shown while it would fail. Asks the provider's public settings, cached for 5 minutes. */
export async function googleSignInEnabled(): Promise<boolean> {
  const config = getSupabasePublicConfig();
  if (!config.ok) return false;
  try {
    const r = await fetch(`${config.config.url}/auth/v1/settings`, { headers: { apikey: config.config.anonKey }, next: { revalidate: 300 }, signal: AbortSignal.timeout(2500) });
    return r.ok && ((await r.json()) as { external?: { google?: unknown } }).external?.google === true;
  } catch {
    return false;
  }
}
