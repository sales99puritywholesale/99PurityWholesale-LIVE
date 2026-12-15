import 'server-only';
import { createPortalServerClient } from '@/portal/db/server';
import { parsePhone } from './phone';

/** Saves the signed-in person's mobile number on their own profile (the database allows nobody else's). */
export async function saveMyPhone(userId: string, phone: string): Promise<boolean> {
  const { data, error } = await createPortalServerClient().from('profiles').update({ phone }).eq('user_id', userId).select('user_id');
  return !error && !!data?.length;
}

/**
 * The signed-in person's mobile number: the profile's, or the one typed at sign-up (copied to the profile the first time it is asked for).
 * null = there is none yet; undefined = the database could not be asked, so nobody is stopped for it.
 */
export async function myPhone(userId: string): Promise<string | null | undefined> {
  const supabase = createPortalServerClient();
  const { data, error } = await supabase.from('profiles').select('phone').eq('user_id', userId).maybeSingle();
  if (error || !data) return undefined;
  if (data.phone) return String(data.phone);
  const typed = (await supabase.auth.getUser()).data.user?.user_metadata?.phone;
  const phone = typeof typed === 'string' ? parsePhone(typed) : null;
  if (phone) await saveMyPhone(userId, phone);
  return phone;
}
