'use client';

import { Building2, Check, Copy, Link2, MoreHorizontal, Package, Printer } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';

const btn = 'inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow';

/** Header buttons of the invoice page: a "…" menu (copy, open order or organization) and Print (the browser's print window can save it as a PDF). */
export function InvoiceActions({ invoiceNumber, organizationId, orderId }: { invoiceNumber: string; organizationId: string; orderId: string | null }) {
  const [done, setDone] = useState<string | null>(null);
  const copy = (key: string, text: string) => { void navigator.clipboard?.writeText(text).then(() => { setDone(key); setTimeout(() => setDone(null), 1600); }).catch(() => undefined); };
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><button type="button" aria-label="More actions" className={`${btn} !px-4 data-[state=open]:border-cyan-300`}><MoreHorizontal aria-hidden="true" className="h-4 w-4" /></button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy('n', invoiceNumber); }}>{done === 'n' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{done === 'n' ? 'Copied' : 'Copy invoice number'}</DropdownMenuItem>
          <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy('l', window.location.href.split('?')[0]!); }}>{done === 'l' ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}{done === 'l' ? 'Copied' : 'Copy link to this page'}</DropdownMenuItem>
          {orderId && <DropdownMenuItem asChild><Link href={`/hq-x7k4/orders/${orderId}`}><Package aria-hidden="true" />Open order</Link></DropdownMenuItem>}
          <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${organizationId}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <button type="button" onClick={() => window.print()} className={btn}><Printer aria-hidden="true" className="h-4 w-4" />Print / Save PDF</button>
    </>
  );
}
