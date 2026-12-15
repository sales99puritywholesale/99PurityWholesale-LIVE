import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { applicationSchema, signupSchema, BUSINESS_TYPES, VOLUME_TIERS } from '@/lib/portal/applications/schemas';
import { APPLICATION_MESSAGES } from '@/lib/portal/applications/messages';
import { decideRoute } from '@/lib/portal/route-policy';
import { PORTAL_PUBLIC_PATHS } from '@/lib/portal/paths';

const goodApp = {
  company: 'Acme Labs', contactName: 'Dr A', phone: '', website: '', businessType: BUSINESS_TYPES[0], state: 'TX', monthlyVolume: VOLUME_TIERS[0], products: 'BPC-157', notes: '', attest: true,
};

describe('self-service sign-up input', () => {
  const ok = { phone: '(727) 251-3874', fullName: ' Dr A ', email: ' A@Example.com ', password: 'correct-horse-9', confirm: 'correct-horse-9' };
  it('normalises name and e-mail', () => {
    const r = signupSchema.safeParse(ok);
    expect(r.success && r.data.email).toBe('a@example.com');
    expect(r.success && r.data.fullName).toBe('Dr A');
  });
  it('rejects short, mismatched and e-mail-equal passwords', () => {
    expect(signupSchema.safeParse({ ...ok, password: 'short', confirm: 'short' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...ok, confirm: 'different-pass-1' }).success).toBe(false);
    expect(signupSchema.safeParse({ ...ok, email: 'longenough@x.io', password: 'longenough@x.io', confirm: 'longenough@x.io' }).success).toBe(false);
  });
});

describe('application input', () => {
  it('accepts a complete application and drops empty optionals', () => {
    const r = applicationSchema.safeParse(goodApp);
    expect(r.success).toBe(true);
    expect(r.success && r.data.phone).toBeUndefined();
  });
  it('requires the attestation and valid choices', () => {
    expect(applicationSchema.safeParse({ ...goodApp, attest: false }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...goodApp, businessType: 'Pirate' }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...goodApp, company: '' }).success).toBe(false);
    expect(applicationSchema.safeParse({ ...goodApp, notes: 'x'.repeat(801) }).success).toBe(false);
  });
  it('has fixed copy for every database refusal code', () => {
    for (const c of ['already_pending', 'too_many_applications', 'email_not_confirmed', 'attestation_required', 'already_in_organization']) expect(APPLICATION_MESSAGES[c]).toBeTruthy();
  });
});

describe('sign-up routing', () => {
  it('/signup is a public portal path', () => {
    expect(PORTAL_PUBLIC_PATHS).toContain('/signup');
    const d = decideRoute({ pathname: '/signup', portalEnabled: true, authConfigured: true, authenticated: false });
    expect(d.type).toBe('allow');
  });
  it('signed-in visitors are moved off /signup', () => {
    const d = decideRoute({ pathname: '/signup', portalEnabled: true, authConfigured: true, authenticated: true });
    expect(d.type).toBe('redirect');
  });
});

describe('self-application migration draft', () => {
  const sql = readFileSync('supabase/review/p10a/20261201000100_p10a_self_application.sql', 'utf8');
  it('uses LF endings and only authenticated may execute', () => {
    expect(sql.includes('\r')).toBe(false);
    expect(sql).toMatch(/grant execute on function public\.rpc_my_application_submit[\s\S]*to authenticated;/);
    expect(sql).not.toMatch(/grant execute[^;]*to anon/i);
    expect(sql).toMatch(/set search_path = ''/);
  });
});
