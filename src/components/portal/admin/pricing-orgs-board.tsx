'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { createOrgAction } from '@/app/(portal)/hq-x7k4/commerce-actions';
import type { AdminOrg } from '@/lib/portal/commerce/server';
import { DialogButton } from './dialog-button';

const panel = 'rounded-2xl border border-white/70 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';

export function PricingOrgsBoard({ orgs }: { orgs: readonly AdminOrg[] }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [show, setShow] = useState<'all' | 'empty'>('all');
  const needle = q.trim().toLowerCase();
  const list = orgs.filter((o) => (show === 'all' || o.assigned_products === 0) && (!needle || o.name.toLowerCase().includes(needle) || o.code.toLowerCase().includes(needle)));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-[240px] flex-1">
          <span className="sr-only">Search organizations</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or code..." className={cn(input, 'rounded-full pl-11')} />
        </label>
        <div role="group" aria-label="Show" className="flex rounded-full bg-slate-100 p-1">
          {([['all', 'All'], ['empty', 'No catalog yet']] as const).map(([id, text]) => <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all', show === id ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600')}>{text}</button>)}
        </div>
        <DialogButton key={orgs.length} label="New organization" icon={<Plus aria-hidden="true" className="h-4 w-4" />} title="New organization" description="You can publish products and set markups once it exists." className="h-11 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)]">
          <form action={createOrgAction} className="space-y-3">
            <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-600">Name</span><input name="name" required maxLength={200} className={input} /></label>
            <label className="block"><span className="mb-1 block text-xs font-semibold text-slate-600">Code (letters, digits, dash; 3 to 20)</span><input name="code" required minLength={3} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9\-]{2,19}" className={cn(input, 'uppercase')} /></label>
            <button type="submit" className="w-full rounded-full bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700">Create</button>
          </form>
        </DialogButton>
      </div>
      <section className={panel}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Organizations</caption>
            <thead><tr className="border-b border-slate-100 text-slate-500">
              <th scope="col" className="px-5 py-3.5 font-semibold">Organization</th><th scope="col" className="px-3 py-3.5 font-semibold">Status</th><th scope="col" className="px-3 py-3.5 font-semibold">Members</th>
              <th scope="col" className="px-3 py-3.5 font-semibold">Published products</th><th scope="col" className="px-3 py-3.5 font-semibold">Markup rules</th><th scope="col" className="px-5 py-3.5"><span className="sr-only">Actions</span></th>
            </tr></thead>
            <tbody>
              {list.map((o) => (
                <motion.tr key={o.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-b border-slate-100 transition-colors last:border-0 hover:bg-cyan-50/30">
                  <td className="px-5 py-4"><p className="font-semibold text-slate-900">{o.name}</p><p className="text-xs text-slate-500">{o.code}</p></td>
                  <td className="px-3 py-4"><span className={cn('rounded-full px-3 py-1 text-xs font-semibold capitalize', o.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{o.status}</span></td>
                  <td className="px-3 py-4 tabular-nums text-slate-700">{o.members}</td>
                  <td className="px-3 py-4 tabular-nums text-slate-700">{o.assigned_products > 0 ? o.assigned_products : <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">None yet</span>}</td>
                  <td className="px-3 py-4 tabular-nums text-slate-700">{o.rules > 0 ? o.rules : <span className="text-slate-400">Base price</span>}</td>
                  <td className="px-5 py-4 text-right"><Link href={`/hq-x7k4/pricing/${o.id}`} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700">Manage<ArrowRight aria-hidden="true" className="h-4 w-4" /></Link></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <p className="px-6 py-14 text-center text-sm text-slate-500">{orgs.length === 0 ? 'No organizations yet.' : 'Nothing matches.'}</p>}
        </div>
      </section>
    </div>
  );
}
