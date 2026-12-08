'use client';

import { useInView } from 'framer-motion';
import { useRef, type ReactNode } from 'react';

/** Mounts its children only once they scroll into view, so a chart low on the page plays its animation where it can be seen. */
export function WhenVisible({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  return <div ref={ref} className={className}>{seen ? children : null}</div>;
}
