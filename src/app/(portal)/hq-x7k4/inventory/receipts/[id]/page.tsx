import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { requireStaffCapability } from '@/lib/portal/staff-gate';
import { getStaffAccessContext } from '@/lib/portal/staff-access';
import { evaluateCapability } from '@/lib/portal/permissions/evaluate';
import { adminReceiptGet } from '@/lib/portal/inventory/server';
import { uuid } from '@/lib/portal/inventory/schemas';
import { dateOnly } from '@/components/portal/billing-ui';
import { Flash, type Sp } from '@/components/portal/commerce-ui';
import { Reveal } from '@/components/portal/admin/motion';
import { ReceiveForm } from '@/components/portal/admin/receive-form';

export const metadata: Metadata = { title: 'Receive inbound shipment' };

const STATUS = { expected: ['Expected', 'bg-amber-100 text-amber-700'], received: ['Received', 'bg-emerald-100 text-emerald-700'], cancelled: ['Cancelled', 'bg-rose-100 text-rose-700'] } as const;

export default async function Page({ params, searchParams }: { params: { id: string }; searchParams: Sp }) {
  await requireStaffCapability(`/hq-x7k4/inventory/receipts/${params.id}`, 'org.read');
  if (!uuid.safeParse(params.id).success) notFound();
  const res = await adminReceiptGet(params.id);
  if (!res.ok) notFound();
  const { receipt, lines, locations } = res.data;
  const canReceive = evaluateCapability(await getStaffAccessContext(), 'inventory.adjust').allowed && receipt.status === 'expected';
  const [label, cls] = STATUS[receipt.status];
  return (
    <div className="space-y-5">
      <Flash sp={searchParams} stepUpNext={`/hq-x7k4/inventory/receipts/${receipt.id}`} />
      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500"><Link href="/hq-x7k4/inventory" className="hover:text-slate-900">Inventory</Link><ChevronRight aria-hidden="true" className="h-3.5 w-3.5" /><span className="text-slate-700">{receipt.reference}</span></nav>
        <div className="mt-3 flex flex-wrap items-center gap-3"><h1 className="font-portal-heading text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">{receipt.reference}</h1><span className={`rounded-full px-3.5 py-1 text-sm font-semibold ${cls}`}>{label}</span></div>
        <p className="text-sm text-slate-500">{receipt.organization_name} ({receipt.organization_code}) · Warehouse {receipt.warehouse_code} · Announced {dateOnly(receipt.created_at)}{receipt.received_at ? ` · Received ${dateOnly(receipt.received_at)}` : ''}</p>
      </Reveal>
      {canReceive && locations.length === 0 && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">This warehouse has no locations yet. <Link href="/hq-x7k4/inventory" className="font-semibold underline">Add one</Link> before receiving.</p>}
      {canReceive ? <ReceiveForm receiptId={receipt.id} lines={lines} locations={locations} /> : (
        <Reveal delay={0.06}>
          <section className="rounded-2xl border border-white/70 bg-white p-5 shadow-[0_8px_24px_rgba(16,24,40,0.05)]">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Shipment lines</caption>
              <thead><tr className="text-slate-500"><th scope="col" className="py-2 font-semibold">SKU</th><th scope="col" className="py-2 text-right font-semibold">Expected</th><th scope="col" className="py-2 text-right font-semibold">Received</th></tr></thead>
              <tbody>{lines.map((l) => <tr key={l.id} className="border-t border-slate-100"><td className="py-3 font-semibold text-slate-900">{l.external_sku}<span className="ml-2 font-normal text-slate-500">{l.internal_sku}</span></td><td className="py-3 text-right tabular-nums">{l.expected_units}</td><td className="py-3 text-right font-semibold tabular-nums">{l.received_units ?? '—'}</td></tr>)}</tbody>
            </table>
            {receipt.status === 'expected' && <p className="mt-3 text-xs text-slate-500">Your role can view this shipment but not receive it.</p>}
          </section>
        </Reveal>
      )}
    </div>
  );
}
