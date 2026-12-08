'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';

export type OrgTab = { id: string; label: string; icon: ReactNode; href?: string };

/** Tabs of the organization page. Tabs with an `href` open their own page; the others switch in place (the panel is rendered by the server and passed in), and ?tab= selects one. */
export function OrgDetailTabs({ tabs, panels, initial = 'overview' }: { tabs: readonly OrgTab[]; panels: Readonly<Record<string, ReactNode>>; initial?: string }) {
  const reduce = useReducedMotion();
  const sp = useSearchParams();
  const wanted = sp?.get('tab');
  const [tab, setTab] = useState(wanted && panels[wanted] ? wanted : initial);
  return (
    <div>
      <div role="tablist" aria-label="Organization sections" className="flex flex-wrap gap-x-1 border-b border-slate-200">
        {tabs.map((t) => t.href ? (
          <Link key={t.id} href={t.href} prefetch={false} className="relative flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900">
            {t.icon}{t.label}<ArrowUpRight aria-hidden="true" className="h-3 w-3 text-slate-400" />
          </Link>
        ) : (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors', tab === t.id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
            {t.icon}{t.label}
            {tab === t.id && <motion.span layoutId={reduce ? undefined : 'org-tab'} className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} role="tabpanel" initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.22 }} className="pt-5">
          {panels[tab]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
