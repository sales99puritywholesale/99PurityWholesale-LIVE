'use client';

import { Building2, Check, Copy, FileText, Link2, MoreHorizontal, Printer } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';

/** "More Actions" menu of the order page: copy the number or the page link, open the organization or the invoice, print. */
export function OrderMoreActions({ orderNumber, organizationId, invoiceId }: { orderNumber: string; organizationId: string; invoiceId: string | null }) {
  const [done, setDone] = useState<string | null>(null);
  const copy = (key: string, text: string) => { void navigator.clipboard?.writeText(text).then(() => { setDone(key); setTimeout(() => setDone(null), 1600); }).catch(() => undefined); };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100"><MoreHorizontal aria-hidden="true" className="h-4 w-4" />More Actions</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy('n', orderNumber); }}>{done === 'n' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{done === 'n' ? 'Copied' : 'Copy order number'}</DropdownMenuItem>
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy('l', window.location.href.split('?')[0]!); }}>{done === 'l' ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}{done === 'l' ? 'Copied' : 'Copy link to this page'}</DropdownMenuItem>
        <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${organizationId}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>
        {invoiceId && <DropdownMenuItem asChild><Link href={`/hq-x7k4/invoices/${invoiceId}`}><FileText aria-hidden="true" />Open invoice</Link></DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => window.print()}><Printer aria-hidden="true" />Print</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
