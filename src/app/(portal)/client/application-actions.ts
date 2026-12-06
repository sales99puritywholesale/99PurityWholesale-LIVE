'use server';

import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/portal/auth';
import { applicationSchema } from '@/lib/portal/applications/schemas';
import { myApplicationSubmit } from '@/lib/portal/applications/server';
import { back } from '@/components/portal/commerce-ui';

/**
 * Self-service wholesale application. The caller must be signed in; the database (rpc_my_application_submit) uses the caller's own CONFIRMED account e-mail as the
 * contact address, refuses staff/members/duplicates, and caps the number of applications. Nothing about status or approval is accepted from the browser.
 */
const PATH = '/client';
const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

export async function submitApplicationAction(f: FormData): Promise<void> {
  await requireUser(PATH);
  // Honeypot: bots fill it, people never see it.
  if (str(f, 'company_site') !== '') redirect(back(PATH, {}, { ok: true }));
  const p = applicationSchema.safeParse({
    company: str(f, 'company'), contactName: str(f, 'contactName'), phone: str(f, 'phone'), website: str(f, 'website'), businessType: str(f, 'businessType'),
    state: str(f, 'state'), monthlyVolume: str(f, 'monthlyVolume'), products: str(f, 'products'),
    ...(str(f, 'contactMethod') ? { contactMethod: str(f, 'contactMethod') } : {}), notes: str(f, 'notes'), attest: f.get('attest') === 'on',
  });
  if (!p.success) {
    const attestOnly = p.error.issues.every((i) => i.path[0] === 'attest');
    redirect(back(PATH, {}, { ok: false, code: attestOnly ? 'attestation_required' : 'check_details' }));
  }
  const r = await myApplicationSubmit(p.data);
  redirect(back(PATH, {}, r.ok ? { ok: true } : r));
}
