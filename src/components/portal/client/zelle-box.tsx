import { MethodPill } from '../method-pill';
import { ZELLE_NUMBER } from '@/lib/portal/billing/zelle';

/** Where to send the money and what to write in the memo (`reference` is the order or invoice number). */
export function ZelleBox({ amount, reference }: { amount: string; reference: string }) {
  return (
    <div className="rounded-xl border border-[#6D1ED4]/15 bg-[#6D1ED4]/5 p-4 text-sm text-slate-700">
      <MethodPill method="zelle" />
      <p className="mt-2">Send exactly <span className="font-bold text-slate-900">{amount}</span> to</p>
      <p className="font-portal-heading text-2xl font-extrabold tabular-nums text-[#5B16B4]">{ZELLE_NUMBER}</p>
      <p className="mt-1">Write <span className="font-bold text-slate-900">{reference}</span> in the Zelle memo.</p>
    </div>
  );
}
