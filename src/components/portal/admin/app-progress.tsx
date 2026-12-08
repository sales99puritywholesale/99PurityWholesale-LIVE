'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/portal/utils';

export type ProgressStep = { label: string; sub: string; state: 'done' | 'current' | 'todo' | 'bad' };

/** Four-step tracker. The connecting lines fill in and the steps pop in one after the other when the page opens. */
export function AppProgress({ steps }: { steps: readonly ProgressStep[] }) {
  const reduce = useReducedMotion();
  return (
    <ol className="grid grid-cols-4" aria-label="Application progress">
      {steps.map((s, i) => {
        const lineDone = steps[i + 1] ? steps[i + 1]!.state !== 'todo' : false;
        return (
          <li key={s.label} className="relative flex flex-col items-center text-center" aria-current={s.state === 'current' ? 'step' : undefined}>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="absolute left-1/2 top-[13px] h-[3px] w-full rounded-full bg-slate-200">
                <motion.span className={cn('block h-full origin-left rounded-full', lineDone ? 'bg-emerald-500' : 'bg-transparent')} initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, delay: 0.25 + i * 0.3, ease: [0.16, 1, 0.3, 1] }} />
              </span>
            )}
            <motion.span
              initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 22, delay: 0.1 + i * 0.3 }}
              className={cn('relative z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 bg-white', s.state === 'done' && 'border-emerald-500 bg-emerald-500 text-white', s.state === 'current' && 'border-cyan-500 ring-4 ring-cyan-100', s.state === 'bad' && 'border-rose-500 bg-rose-500 text-white', s.state === 'todo' && 'border-slate-300')}
            >
              {s.state === 'done' && <Check aria-hidden="true" className="h-4 w-4" strokeWidth={3} />}
              {s.state === 'bad' && <X aria-hidden="true" className="h-4 w-4" strokeWidth={3} />}
              {s.state === 'current' && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-cyan-500" />}
            </motion.span>
            <p className={cn('mt-2 text-sm font-semibold', s.state === 'todo' ? 'text-slate-500' : 'text-slate-900')}>{s.label}</p>
            <p className="text-xs text-slate-500">{s.sub}</p>
          </li>
        );
      })}
    </ol>
  );
}
