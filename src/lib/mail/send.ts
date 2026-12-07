import 'server-only';
import { Resend } from 'resend';
import type { MailContent } from './templates';

/**
 * Sends one transactional e-mail through Resend, using the same settings as the public forms:
 *   RESEND_API_KEY (required), SENDER_EMAIL (an address on the verified domain; the Resend sandbox sender only delivers to the account owner).
 * Never throws and never echoes provider errors: returns true only when the provider accepted the message. A missing key means "not configured", not a crash.
 */
export async function sendMail(to: string | readonly string[], content: MailContent, replyTo?: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const recipients = (Array.isArray(to) ? to : [to]).map((x) => String(x).trim()).filter((x) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x) && x.length <= 254);
  if (!key || recipients.length === 0) return false;
  const sender = process.env.SENDER_EMAIL || 'onboarding@resend.dev';
  try {
    const { error } = await new Resend(key).emails.send({
      from: `99 Purity Wholesale <${sender}>`,
      to: [...recipients],
      subject: content.subject,
      html: content.html,
      text: content.text,
      ...(replyTo ? { replyTo } : {}),
    });
    return !error;
  } catch {
    return false;
  }
}

/** The team inbox(es) that receive internal notifications (the same NOTIFICATION_EMAIL list the public forms use). */
export function teamRecipients(): string[] {
  const raw = process.env.NOTIFICATION_EMAIL || 'sales@99puritywholesale.com';
  return raw.split(',').map((x) => x.trim()).filter(Boolean);
}
