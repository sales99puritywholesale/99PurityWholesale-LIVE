'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireUser } from '@/lib/portal/auth';
import { call } from '@/lib/portal/rpc-call';
import { back } from '@/components/portal/commerce-ui';
import { saveMyPhone } from '@/lib/portal/profile-phone';
import { parsePhone } from '@/lib/portal/phone';

/** Opens the caller's own customer account: no approval. The database refuses staff, unconfirmed e-mails and removed members. */
export async function openAccountAction(f: FormData): Promise<void> {
  const user = await requireUser('/client');
  const phone = parsePhone(String(f.get('phone') ?? ''));
  if (!phone) redirect(back('/client', {}, { ok: false, code: 'invalid_response' }));
  const p = z.object({ name: z.string().trim().min(1).max(200), attest: z.literal(true) }).safeParse({ name: String(f.get('name') ?? ''), attest: f.get('attest') === 'on' });
  if (!p.success) redirect(back('/client', {}, { ok: false, code: 'invalid_response' }));
  await saveMyPhone(user.id, phone);
  const r = await call('rpc_my_account_open', { p_name: p.data.name, p_attest: true }, z.object({ code: z.string() }));
  redirect(r.ok ? '/client/shop' : back('/client', {}, r));
}
