'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** A progress bar that fills from the left when the page opens. */
export function GrowBar({ percent, label }: { percent: number; label: string }) {
  const reduce = useReducedMotion();
  const pct = Math.max(0, Math.min(100, percent));
  return (
    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
      <motion.div className={pct >= 100 ? 'h-full rounded-full bg-emerald-500' : 'h-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500'} initial={reduce ? false : { width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }} />
    </div>
  );
}
