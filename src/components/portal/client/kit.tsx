import type { LucideIcon } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/portal/utils';
import { Reveal } from '../admin/motion';

/** The customer portal's building blocks, in the same look as the admin portal. */
export const CARD = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
export const INPUT = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition-shadow focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 read-only:bg-slate-50';
export const PRIMARY = 'inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5 disabled:opacity-60';
export const QUIET = 'inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-cyan-300 hover:text-cyan-700';
export const LINK = 'font-semibold text-indigo-600 hover:underline';
export const TONES = { good: 'bg-emerald-100 text-emerald-700', warn: 'bg-amber-100 text-amber-700', info: 'bg-sky-100 text-sky-700', bad: 'bg-rose-100 text-rose-700', off: 'bg-slate-100 text-slate-600' } as const;
export type Tone = keyof typeof TONES;

export const Pill = ({ tone, children }: { tone: Tone; children: ReactNode }) => <span className={cn('inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', TONES[tone])}>{children}</span>;

export function Header({ title, description, actions }: { title: string; description: ReactNode; actions?: ReactNode }) {
  return (
    <Reveal className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-portal-heading text-[34px] font-extrabold leading-tight tracking-tight text-slate-900">{title}</h1>
        <p className="text-[15px] text-slate-500">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </Reveal>
  );
}

export function Card({ title, icon: Icon, action, children, className, delay = 0.06, id }: { title?: ReactNode; icon?: LucideIcon; action?: ReactNode; children: ReactNode; className?: string; delay?: number; id?: string }) {
  return (
    <Reveal delay={delay} className={cn(CARD, 'min-w-0', className)}>
      <div id={id} className="scroll-mt-24">
        {title && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-3 font-portal-heading text-lg font-bold text-slate-900">
              {Icon && <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><Icon aria-hidden="true" className="h-[18px] w-[18px]" /></span>}
              {title}
            </h2>
            {action}
          </div>
        )}
        {children}
      </div>
    </Reveal>
  );
}

export function Stat({ icon: Icon, tint, title, value, delay = 0.04 }: { icon: LucideIcon; tint: string; title: string; value: ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay}>
      <div className={cn(CARD, 'flex h-full items-center gap-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,24,40,0.10)]')}>
        <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', tint)}><Icon aria-hidden="true" className="h-6 w-6" /></span>
        <div className="min-w-0"><p className="truncate font-portal-heading text-2xl font-extrabold text-slate-900">{value}</p><p className="text-sm text-slate-600">{title}</p></div>
      </div>
    </Reveal>
  );
}

export const Empty = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
    <Icon aria-hidden="true" className="mx-auto h-9 w-9 text-slate-300" />
    <p className="mx-auto mt-3 max-w-md text-sm text-slate-500">{children}</p>
  </div>
);

export function Field({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return <label className={cn('block', wide && 'sm:col-span-2')}><span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>{children}</label>;
}

export const Text = (props: InputHTMLAttributes<HTMLInputElement>) => <input {...props} className={cn(INPUT, props.className)} />;
export const Area = (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} className={cn(INPUT, 'h-auto py-2.5', props.className)} />;

/** A checkbox drawn in the portal's style; it is still a real checkbox, so forms and "required" work. */
export function Check({ children, ...props }: InputHTMLAttributes<HTMLInputElement> & { children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
      <span className="relative mt-0.5 flex h-5 w-5 shrink-0">
        <input {...props} type="checkbox" className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-slate-300 bg-white transition-colors checked:border-cyan-600 checked:bg-cyan-600 focus-visible:ring-4 focus-visible:ring-cyan-100" />
        <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute inset-0 hidden text-white peer-checked:block"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span>{children}</span>
    </label>
  );
}
