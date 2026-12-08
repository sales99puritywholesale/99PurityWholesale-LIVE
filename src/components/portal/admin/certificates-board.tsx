'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, FileCheck2, FileUp, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { cn } from '@/lib/portal/utils';
import { downloadAdminCertificateAction, publishCertificateAction, withdrawCertificateAction } from '@/app/(portal)/hq-x7k4/aftersales-actions';
import type { AdminCertificateRow } from '@/lib/portal/aftersales/server';
import { DateField } from './date-range';
import { Select } from '@/components/portal/ui/select';

type Org = { id: string; name: string; code: string };
type Targets = { lots: { id: string; lot_number: string; product_name: string | null; expires_on: string | null }[]; orders: { id: string; order_number: string; status: string }[] };
const panel = 'rounded-2xl border border-white/70 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(16,24,40,0.05)]';
const input = 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100';
const lab = 'mb-1 block text-xs font-semibold text-slate-600';

/** Publish a certificate (left) and find, open or withdraw existing ones (right). */
export function CertificatesBoard({ orgs, orgId, targets, certificates }: { orgs: readonly Org[]; orgId: string | null; targets: Targets | null; certificates: readonly AdminCertificateRow[] | null }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [pending, start] = useTransition();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | 'published' | 'withdrawn'>('all');
  const [fileName, setFileName] = useState('');
  const [lot, setLot] = useState('');
  const [order, setOrder] = useState('');
  const [withdrawing, setWithdrawing] = useState<string | null>(null);

  const needle = q.trim().toLowerCase();
  const list = (certificates ?? []).filter((c) => (status === 'all' || c.status === status)
    && (!needle || [c.title, c.organization_name, c.lot_number ?? '', c.order_number ?? '', c.file_name].some((v) => v.toLowerCase().includes(needle))));
  const choose = (id: string) => { setLot(''); setOrder(''); start(() => router.push(`/hq-x7k4/inventory/certificates${id ? `?org=${id}` : ''}`, { scroll: false })); };

  return (
    <div className="grid gap-5 xl:grid-cols-[26rem_1fr]">
      <section className={cn(panel, 'self-start')}>
        <h2 className="font-portal-heading text-lg font-bold text-slate-900">Publish a certificate</h2>
        <label className="mt-3 block"><span className={lab}>Organization</span>
          <Select value={orgId ?? ''} onChange={(e) => choose(e.target.value)} className={cn(input, pending && 'opacity-60')}>
            <option value="">Choose...</option>
            {orgs.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.code})</option>)}
          </Select>
        </label>
        {!orgId && <p className="mt-3 text-sm text-slate-500">Choose an organization to attach a certificate to one of its lots or orders.</p>}
        {orgId && targets && targets.lots.length === 0 && targets.orders.length === 0 && <p className="mt-3 text-sm text-slate-500">This organization has no lots or orders yet. Receive stock first, or wait for an order.</p>}
        {orgId && targets && (targets.lots.length > 0 || targets.orders.length > 0) && (
          <form key={`${orgId}-${certificates?.length ?? 0}`} action={publishCertificateAction} className="mt-3 space-y-3">
            <input type="hidden" name="organizationId" value={orgId} />
            <label className="block"><span className={lab}>Title</span><input name="title" required maxLength={160} placeholder="BPC-157 10 mg, lot A123" className={input} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label><span className={lab}>Lot</span><Select name="lotId" value={lot} onChange={(e) => setLot(e.target.value)} required={!order} className={input}><option value="">None</option>{targets.lots.map((l) => <option key={l.id} value={l.id}>{l.product_name ?? 'Product'} · {l.lot_number}</option>)}</Select></label>
              <label><span className={lab}>Order</span><Select name="orderId" value={order} onChange={(e) => setOrder(e.target.value)} className={input}><option value="">None</option>{targets.orders.map((o) => <option key={o.id} value={o.id}>{o.order_number} ({o.status})</option>)}</Select></label>
            </div>
            <div><span className={lab}>Issue date (optional)</span><DateField name="issuedOn" label="Issue date" clearable /></div>
            <label className="relative block rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center transition-colors focus-within:border-cyan-400 hover:border-cyan-300 hover:bg-cyan-50/40">
              <FileUp aria-hidden="true" className="mx-auto h-7 w-7 text-cyan-600" />
              <span className="mt-2 block text-sm font-semibold text-slate-900">{fileName || 'Drop the file here, or click to choose'}</span>
              <span className="block text-xs text-slate-500">PDF, PNG or JPEG, up to 10 MB</span>
              <input name="file" type="file" required accept="application/pdf,image/png,image/jpeg" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')} className="absolute inset-0 cursor-pointer opacity-0" />
            </label>
            <p className="text-xs text-slate-500">Choose at least a lot or an order. The customer is emailed when it is published.</p>
            <button type="submit" className="w-full rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.30)] transition-all hover:-translate-y-0.5">Publish certificate</button>
          </form>
        )}
      </section>

      <section className={panel}>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="mr-auto font-portal-heading text-lg font-bold text-slate-900">Certificates</h2>
          <label className="relative min-w-[220px]">
            <span className="sr-only">Search certificates</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, lot, order..." className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100" />
          </label>
          <div role="group" aria-label="Status" className="flex rounded-full bg-slate-100 p-1">
            {(['all', 'published', 'withdrawn'] as const).map((s) => <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)} className={cn('rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-all', status === s ? 'bg-white text-cyan-700 shadow-sm' : 'text-slate-600')}>{s}</button>)}
          </div>
        </div>
        {certificates === null && <p className="mt-4 text-sm text-slate-500">You can publish certificates but not read the list (the documents permission is needed).</p>}
        {certificates !== null && list.length === 0 && <p className="py-12 text-center text-sm text-slate-500">{certificates.length === 0 ? 'No certificates yet.' : 'No certificates match.'}</p>}
        <ul className="mt-2 divide-y divide-slate-100">
          {list.map((c, i) => (
            <motion.li key={c.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.03 }} className="py-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', c.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400')}><FileCheck2 aria-hidden="true" className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{c.title}</p>
                  <p className="text-xs text-slate-500">{[c.organization_name, c.lot_number ? `lot ${c.lot_number}` : null, c.order_number, `added ${c.created_at.slice(0, 10)}`].filter(Boolean).join(' · ')}</p>
                  {c.status === 'withdrawn' && c.withdraw_reason && <p className="text-xs text-rose-600">Withdrawn: {c.withdraw_reason}</p>}
                </div>
                <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', c.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{c.status === 'published' ? 'Published' : 'Withdrawn'}</span>
                <form action={downloadAdminCertificateAction}><input type="hidden" name="id" value={c.id} /><button type="submit" className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:text-cyan-700"><ExternalLink aria-hidden="true" className="h-4 w-4" />Open</button></form>
                {c.status === 'published' && <button type="button" aria-expanded={withdrawing === c.id} onClick={() => setWithdrawing(withdrawing === c.id ? null : c.id)} className="text-sm font-semibold text-slate-500 hover:text-rose-600">Withdraw</button>}
              </div>
              {withdrawing === c.id && c.status === 'published' && (
                <form action={withdrawCertificateAction} className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-rose-50/60 p-3">
                  <input type="hidden" name="id" value={c.id} />{orgId && <input type="hidden" name="org" value={orgId} />}
                  <input name="reason" required maxLength={300} placeholder="Reason for withdrawing" aria-label={`Reason for withdrawing ${c.title}`} className={cn(input, 'min-w-[14rem] flex-1')} />
                  <button type="submit" className="rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Confirm withdrawal</button>
                </form>
              )}
            </motion.li>
          ))}
        </ul>
      </section>
    </div>
  );
}
