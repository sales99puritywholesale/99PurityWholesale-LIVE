'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Clock3, Lock, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';

const EASE = [0.16, 1, 0.3, 1] as const;

export type StepItem = {
  no: number; title: string; description: string; staff: boolean;
  view: 'locked' | 'todo' | 'in_progress' | 'submitted' | 'approved' | 'rejected';
  label: string;
  /** What the step holds (server-rendered: lists, forms, review buttons). */
  body: ReactNode;
};

const PILL: Record<StepItem['view'], string> = { locked: '', todo: 'bg-sky-100 text-sky-700', in_progress: 'bg-sky-100 text-sky-700', submitted: 'bg-amber-100 text-amber-700', approved: 'bg-emerald-100 text-emerald-700', rejected: 'bg-rose-100 text-rose-700' };

/** The nine steps of a fulfillment setup. The current step opens by itself; click any unlocked step to open or close it. The line between steps fills in as steps are approved. */
export function OnboardingSteps({ steps }: { steps: readonly StepItem[] }) {
  const reduce = useReducedMotion();
  const current = steps.find((s) => s.view !== 'approved' && s.view !== 'locked')?.no ?? null;
  const [open, setOpen] = useState<number | null>(current);
  return (
    <ol aria-label="Setup steps" className="space-y-1">
      {steps.map((s, i) => {
        const locked = s.view === 'locked';
        const isOpen = open === s.no && !locked;
        const next = steps[i + 1];
        const lineDone = s.view === 'approved';
        return (
          <motion.li key={s.no} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: reduce ? 0 : 0.06 * i, ease: EASE }} className="relative">
            {next && <span aria-hidden="true" className="absolute left-[17px] top-10 -bottom-1 w-0.5 rounded-full bg-slate-200"><motion.span className="block w-full origin-top rounded-full bg-emerald-500" initial={reduce ? false : { height: 0 }} animate={{ height: lineDone ? '100%' : 0 }} transition={{ duration: 0.6, delay: 0.3 + i * 0.08, ease: EASE }} /></span>}
            <div className={cn('rounded-2xl transition-colors', isOpen ? 'bg-gradient-to-r from-cyan-50/80 to-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(6,182,212,0.10)]' : s.no === current ? 'bg-cyan-50/50' : '')}>
              <button type="button" disabled={locked} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.no)} className={cn('flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left', locked ? 'cursor-default' : 'hover:bg-slate-50/70')}>
                <motion.span initial={reduce ? false : { scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.1 + i * 0.06 }}
                  className={cn('relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold bg-white',
                    s.view === 'approved' && 'border-emerald-500 bg-emerald-500 text-white', s.view === 'rejected' && 'border-rose-500 bg-rose-500 text-white', s.view === 'submitted' && 'border-amber-400 text-amber-600',
                    (s.view === 'todo' || s.view === 'in_progress') && 'border-cyan-500 bg-cyan-500 text-white ring-4 ring-cyan-100', locked && 'border-slate-200 text-slate-400')}>
                  {s.view === 'approved' ? <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} /> : s.view === 'rejected' ? <X aria-hidden="true" className="h-4 w-4" strokeWidth={3} /> : s.view === 'submitted' ? <Clock3 aria-hidden="true" className="h-4 w-4" /> : s.no}
                </motion.span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2"><span className={cn('font-semibold', locked ? 'text-slate-500' : 'text-slate-900')}>{s.title}</span>{s.staff && <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">Staff</span>}</span>
                  <span className="block text-sm text-slate-500">{s.description}</span>
                </span>
                {locked ? <Lock aria-label="Locked until the earlier steps are approved" className="h-4 w-4 shrink-0 text-slate-400" /> : (
                  <span className="flex shrink-0 items-center gap-2">
                    <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', PILL[s.view])}>{s.label}</span>
                    <ChevronDown aria-hidden="true" className={cn('h-4 w-4 text-slate-400 transition-transform duration-300', isOpen && 'rotate-180')} />
                  </span>
                )}
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div key="body" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
                    <div className="ml-[52px] border-t border-slate-100 px-3 pb-4 pt-3 pr-4">{s.body}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

/**
 * "Setup progress" card: a ring that draws itself up to the number of approved steps ("3 of 9" in the middle), next to the step to work on now.
 * Reduced motion shows the final state at once.
 */
export function SetupProgress({ approved, total, current, note }: { approved: number; total: number; current: { no: number; title: string } | null; note: ReactNode }) {
  const reduce = useReducedMotion();
  const R = 40, C = 2 * Math.PI * R;
  const len = total > 0 ? (Math.min(approved, total) / total) * C : 0;
  const done = total > 0 && approved >= total;
  return (
    <div>
      <h2 className="font-portal-heading text-lg font-bold text-slate-900">Setup progress</h2>
      <div className="mt-4 flex items-center gap-5">
        <div className="relative h-[104px] w-[104px] shrink-0" role="img" aria-label={`${approved} of ${total} steps approved`}>
          <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90">
            <circle cx="52" cy="52" r={R} fill="none" stroke="#e6ebf5" strokeWidth="9" />
            <motion.circle cx="52" cy="52" r={R} fill="none" stroke={done ? '#10b981' : '#06b6d4'} strokeWidth="9" strokeLinecap="round"
              initial={reduce ? false : { strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${len} ${C - len}` }} transition={{ duration: 1.2, delay: 0.2, ease: EASE }} />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-portal-heading text-[17px] font-bold text-slate-900">{approved} of {total}</span>
        </div>
        <div className="min-w-0">
          {done ? (
            <><p className="font-portal-heading text-xl font-extrabold text-slate-900">All steps approved</p><p className="text-base font-medium text-emerald-600">Ready to go live</p></>
          ) : current ? (
            <><p className="font-portal-heading text-xl font-extrabold text-slate-900">Step {current.no}</p><p className="text-base font-medium text-cyan-600">{current.title}</p></>
          ) : (
            <><p className="font-portal-heading text-xl font-extrabold text-slate-900">Waiting</p><p className="text-base font-medium text-slate-500">Earlier steps must be approved first</p></>
          )}
        </div>
      </div>
      <div className={cn('mt-4 rounded-xl p-3.5 text-sm', done ? 'bg-emerald-50 text-emerald-900' : 'bg-sky-50 text-sky-900')}>{note}</div>
    </div>
  );
}
