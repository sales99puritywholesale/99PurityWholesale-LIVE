import 'server-only';
import { Resend } from 'resend';
import type { MailContent } from './templates';

export type MailStream = 'accounts' | 'orders' | 'billing' | 'fulfillment';

/** accounts@, orders@, billing@ or fulfillment@ on the domain of SENDER_EMAIL. Any address on a domain verified in Resend can send. */
export function senderFor(from?: MailStream): string {
  const base = process.env.SENDER_EMAIL;
  if (!base) return 'onboarding@resend.dev';
  const domain = base.split('@')[1];
  return from && domain ? `${from}@${domain}` : base;
}

/**
 * Sends one transactional e-mail through Resend, using the same settings as the public forms:
 *   RESEND_API_KEY (required), SENDER_EMAIL (an address on the verified domain; the Resend sandbox sender only delivers to the account owner).
 * Never throws and never echoes provider errors: returns true only when the provider accepted the message. A missing key means "not configured", not a crash.
 */
export async function sendMail(to: string | readonly string[], content: MailContent, replyTo?: string, from?: MailStream): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const recipients = (Array.isArray(to) ? to : [to]).map((x) => String(x).trim()).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) && x.length <= 254);
  if (!key) { console.error('[mail] not sent: RESEND_API_KEY is not set on this deployment'); return false; }
  if (recipients.length === 0) { console.error('[mail] not sent: no valid recipient address'); return false; }
  const sender = senderFor(from);
  if (!process.env.SENDER_EMAIL) console.error('[mail] SENDER_EMAIL is not set: using the Resend sandbox sender, which only delivers to the Resend account owner');
  try {
    const { error } = await new Resend(key).emails.send({
      from: `99 Purity Wholesale <${sender}>`,
      to: [...recipients],
      subject: content.subject,
      html: content.html,
      text: content.text,
      // team and public-form mail keeps its own reply address; customer mail without one gets a monitored inbox, since orders@ and billing@ may not be mailboxes
      ...(replyTo ? { replyTo } : from ? { replyTo: process.env.REPLY_TO_EMAIL || 'sales@99puritywholesale.com' } : {}),
    });
    if (error) console.error(`[mail] provider refused the message: ${String(error.name ?? '')} ${String(error.message ?? '').slice(0, 300)}`);
    return !error;
  } catch (e) {
    console.error(`[mail] send failed: ${String((e as Error)?.message ?? e).slice(0, 300)}`);
    return false;
  }
}

/** Whether a key and a sender address are present. Says nothing about the values themselves. */
export const mailConfigured = (): boolean => !!process.env.RESEND_API_KEY && !!process.env.SENDER_EMAIL;

/** The team inbox(es) that receive internal notifications (the same NOTIFICATION_EMAIL list the public forms use). */
export function teamRecipients(): string[] {
  const raw = process.env.NOTIFICATION_EMAIL || 'sales@99puritywholesale.com';
  return raw.split(',').map((x) => x.trim()).filter(Boolean);
}
