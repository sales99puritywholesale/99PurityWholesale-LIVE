import 'server-only';
import { z } from 'zod';
import { call } from '@/lib/portal/rpc-call';

const entry = z.object({
  id: z.string().uuid(), created_at: z.string(), organization_name: z.string(), referred_name: z.string().nullable(), entry_type: z.enum(['accrual', 'adjustment', 'payout']),
  amount_cents: z.number().int(), base_cents: z.number().int().nullable(), rate_bps: z.number().int().nullable(), available_at: z.string().nullable(), invoice_number: z.string().nullable(), reason: z.string().nullable(),
});
export type LedgerRow = z.infer<typeof entry>;
export const adminCommissionLedger = () => call('rpc_admin_commission_ledger', {}, z.object({ plans: z.array(z.object({ id: z.string(), created_at: z.string() })), entries: z.array(entry) }));
