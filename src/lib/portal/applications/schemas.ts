import { parsePhone } from '../phone';
import { z } from 'zod';

/** Pure module (no server imports): input rules for sign-up and for the self-service wholesale application. The database enforces the same limits again. */

// The choices mirror the public wholesale application form.
export const BUSINESS_TYPES = [
  'Compounding Pharmacy', 'Wellness Clinic', 'Medical Spa', 'Licensed Distributor', 'Research Institution', 'Functional Medicine Practice', 'Anti-Aging / Longevity Practice', 'Other Licensed Professional',
] as const;
export const VOLUME_TIERS = ['1–9 kits/month (Start Tier)', '10–19 kits/month (Tier 1)', '20–39 kits/month (Tier 2)', '40+ kits/month (Tier 3)'] as const;
export const CONTACT_METHODS = ['Email', 'Phone', 'Text / WhatsApp'] as const;

export const ATTESTATION_TITLE = 'Research Use Attestation';
export const ATTESTATION_TEXT =
  'By submitting this application, I confirm that: (1) I am a licensed professional or authorized representative of a qualified research institution; (2) Products will be used for research and laboratory purposes only; (3) Products will not be used for human consumption, clinical treatment, or resale to end consumers; (4) I accept full responsibility for compliance with all applicable laws.';

export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;

/** Account creation. The password is only length-bounded here (Supabase Auth hashes it); it is never trimmed, logged or echoed. */
export const signupSchema = z
  .object({
    fullName: z.string().trim().min(1).max(120),
    phone: z.string().refine((v) => parsePhone(v) !== null).transform((v) => parsePhone(v)!),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
    password: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX),
    confirm: z.string().max(PASSWORD_MAX),
  })
  .refine((v) => v.password === v.confirm, { path: ['confirm'] })
  .refine((v) => v.password.toLowerCase() !== v.email, { path: ['password'] });
export type SignupInput = z.infer<typeof signupSchema>;

const trimmed = (max: number) => z.string().trim().max(max);
const optional = (max: number) => trimmed(max).optional().transform((v) => (v === undefined || v === '' ? undefined : v));

export const applicationSchema = z.object({
  company: trimmed(200).min(1),
  contactName: trimmed(120).min(1),
  phone: optional(40),
  website: optional(200),
  businessType: z.enum(BUSINESS_TYPES),
  state: trimmed(80).min(1),
  monthlyVolume: z.enum(VOLUME_TIERS),
  products: trimmed(500).min(1),
  contactMethod: z.enum(CONTACT_METHODS).optional(),
  notes: optional(800),
  attest: z.literal(true),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;
