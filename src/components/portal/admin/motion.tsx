'use client';

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its children in when it scrolls into view, staggered by `delay` seconds. Plain element when the visitor prefers reduced motion. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: 0.55, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

const FORMATS = {
  money: (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.round(n) / 100),
  int: (n: number) => String(Math.round(n)),
  percent: (n: number) => `${Math.round(n)}%`,
} as const;

/** Counts up to `value` once when visible. `kind` picks the text format (money values are in cents). */
export function CountUp({ value, kind, className }: { value: number; kind: keyof typeof FORMATS; className?: string }) {
  const format = FORMATS[kind];
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  const text = useTransform(mv, (n) => format(n));
  useEffect(() => {
    if (reduce) { mv.set(value); return; }
    if (!inView) return;
    const c = animate(mv, value, { duration: 1.1, ease: EASE });
    return () => c.stop();
  }, [inView, value, reduce, mv]);
  return <motion.span ref={ref} className={className}>{text}</motion.span>;
}
