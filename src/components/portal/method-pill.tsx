import { ArrowLeftRight, Landmark, ReceiptText, Wallet } from 'lucide-react';

const mark = 'flex h-5 w-5 items-center justify-center rounded-full text-white';
const METHODS = {
  // Zelle is a brand, so it gets its purple and a Z mark; the others are payment types, not brands, so they get an icon
  zelle: { label: 'Zelle', cls: 'bg-[#6D1ED4]/10 text-[#5B16B4]', icon: <span className={`${mark} bg-[#6D1ED4] text-[11px] font-black`}>Z</span> },
  wire: { label: 'Wire', cls: 'bg-sky-100 text-sky-800', icon: <span className={`${mark} bg-sky-600`}><Landmark className="h-3 w-3" /></span> },
  ach: { label: 'ACH', cls: 'bg-emerald-100 text-emerald-800', icon: <span className={`${mark} bg-emerald-600`}><ArrowLeftRight className="h-3 w-3" /></span> },
  check: { label: 'Check', cls: 'bg-amber-100 text-amber-800', icon: <span className={`${mark} bg-amber-500`}><ReceiptText className="h-3 w-3" /></span> },
  other: { label: 'Other', cls: 'bg-slate-100 text-slate-700', icon: <span className={`${mark} bg-slate-500`}><Wallet className="h-3 w-3" /></span> },
} as const;

/** The round mark of each method, for use beside its name (for example in a dropdown). */
export const METHOD_MARKS: Record<string, React.ReactNode> = Object.fromEntries(Object.entries(METHODS).map(([k, m]) => [k, m.icon]));

/** A payment method as a coloured pill with its mark. */
export function MethodPill({ method }: { method: string }) {
  const m = METHODS[method as keyof typeof METHODS] ?? METHODS.other;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full py-0.5 pl-0.5 pr-2.5 align-middle text-xs font-semibold ${m.cls}`}>
      <span aria-hidden="true">{m.icon}</span>{m.label}
    </span>
  );
}
