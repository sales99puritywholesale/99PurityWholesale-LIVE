'use server';

import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/portal/auth';
import { applicationSchema } from '@/lib/portal/applications/schemas';
import { myApplicationSubmit } from '@/lib/portal/applications/server';
import { back } from '@/components/portal/commerce-ui';
import { siteOrigin } from '@/lib/portal/site-origin';
import { sendMail, teamRecipients } from '@/lib/mail/send';
import { applicationReceivedApplicant, applicationReceivedTeam } from '@/lib/mail/templates';

/**
 * Self-service wholesale application. The caller must be signed in; the database (rpc_my_application_submit) uses the caller's own CONFIRMED account e-mail as the
 * contact address, refuses staff/members/duplicates, and caps the number of applications. Nothing about status or approval is accepted from the browser.
 */
const PATH = '/client';
const str = (f: FormData, k: string) => String(f.get(k) ?? '').trim();

export async function submitApplicationAction(f: FormData): Promise<void> {
  const user = await requireUser(PATH);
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
  if (r.ok) {
    // Best effort: a mail problem never undoes or hides the saved application. The applicant's address is their own confirmed sign-in address.
    const d = { company: p.data.company, contactName: p.data.contactName, contactEmail: user.email ?? '', phone: p.data.phone, website: p.data.website, businessType: p.data.businessType,
      state: p.data.state, monthlyVolume: p.data.monthlyVolume, products: p.data.products, notes: p.data.notes };
    const origin = siteOrigin();
    await Promise.allSettled([
      sendMail(teamRecipients(), applicationReceivedTeam(d, `${origin}/hq-x7k4/applications`), user.email ?? undefined),
      ...(user.email ? [sendMail(user.email, applicationReceivedApplicant(d), undefined, 'accounts')] : []),
    ]);
  }
  redirect(back(PATH, {}, r.ok ? { ok: true } : r));
}
