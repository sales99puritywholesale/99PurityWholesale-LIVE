import { MethodPill } from '../method-pill';

/** The payment choice at checkout. Where to send the money is shown, and e-mailed, only once the order exists. */
export function ZelleOption() {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#6D1ED4]/30 bg-[#6D1ED4]/5 p-4 text-sm text-slate-700 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-cyan-100">
      <input type="radio" name="paymentMethod" value="zelle" defaultChecked className="peer sr-only" />
      <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#6D1ED4] bg-white"><span className="h-2.5 w-2.5 rounded-full bg-[#6D1ED4]" /></span>
      <span>
        <MethodPill method="zelle" />
        <span className="mt-2 block">The payment procedure will be provided after you place your order.</span>
      </span>
    </label>
  );
}
