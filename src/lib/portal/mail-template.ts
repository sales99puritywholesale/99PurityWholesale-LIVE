import 'server-only';
import { z } from 'zod';
import { call } from '@/lib/portal/rpc-call';
import { editedNotice, type MailContent, type MailOrder } from '@/lib/mail/templates';
import type { TEMPLATE_KEYS } from '@/lib/portal/aftersales/model';

/** The saved wording for an event, or the built-in e-mail when it cannot be read. */
export async function withTemplate(key: (typeof TEMPLATE_KEYS)[number], vars: Readonly<Record<string, string>>, button: { label: string; url: string }, fallback: MailContent, rows: readonly (readonly [string, string])[] = [], order?: MailOrder): Promise<MailContent> {
  try {
    const r = await call('rpc_notify_template', { p_key: key }, z.object({ subject: z.string(), body: z.string() }));
    return r.ok ? editedNotice(r.data, vars, button, rows, order) : fallback;
  } catch {
    return fallback;
  }
}
