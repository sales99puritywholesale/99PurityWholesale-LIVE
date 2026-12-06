import 'server-only';
import { z } from 'zod';
import { call, type Result } from '../rpc-call';
import type { ApplicationInput } from './schemas';

/**
 * Typed access to the two self-service application functions (supabase/review/p10a/20261201000100_p10a_self_application.sql). Both run with the signed-in user's own session and
 * are not callable without one. The contact e-mail is never sent from the browser: the database uses the caller's confirmed account e-mail.
 */
const mine = z.object({
  is_staff: z.boolean(),
  is_member: z.boolean(),
  application: z
    .object({
      id: z.string().uuid(),
      company_name: z.string(),
      status: z.enum(['new', 'approved', 'rejected']),
      created_at: z.string(),
      reviewed_at: z.string().nullable(),
      review_note: z.string().nullable(),
    })
    .nullable(),
});
export type MyApplicationState = z.infer<typeof mine>;

export const myApplicationGet = (): Promise<Result<MyApplicationState>> => call('rpc_my_application_get', {}, mine);

export const myApplicationSubmit = (v: ApplicationInput): Promise<Result<{ id: string }>> =>
  call(
    'rpc_my_application_submit',
    {
      p_company: v.company, p_contact_name: v.contactName, p_phone: v.phone ?? null, p_website: v.website ?? null, p_business_type: v.businessType, p_state: v.state,
      p_monthly_volume: v.monthlyVolume, p_products: v.products, p_contact_method: v.contactMethod ?? null, p_notes: v.notes ?? null, p_attest: v.attest,
    },
    z.object({ id: z.string().uuid() }),
  );
