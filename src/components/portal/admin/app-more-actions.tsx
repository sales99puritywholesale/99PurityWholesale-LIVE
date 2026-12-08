'use client';

import { Building2, Check, Copy, ExternalLink, Link2, MoreHorizontal, Printer } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '../ui/dropdown-menu';

/** "More Actions" menu of the application page: copy the e-mail or the page link, open the website or the created organization, print. */
export function AppMoreActions({ email, website, organizationId }: { email: string | null; website: string | null; organizationId: string | null }) {
  const [done, setDone] = useState<string | null>(null);
  const copy = (key: string, text: string) => { void navigator.clipboard?.writeText(text).then(() => { setDone(key); setTimeout(() => setDone(null), 1600); }).catch(() => undefined); };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-800 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100"><MoreHorizontal aria-hidden="true" className="h-4 w-4" />More Actions</button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {email && <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy('email', email); }}>{done === 'email' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{done === 'email' ? 'Copied' : 'Copy e-mail'}</DropdownMenuItem>}
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); copy('link', window.location.href.split('?')[0]!); }}>{done === 'link' ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}{done === 'link' ? 'Copied' : 'Copy link to this page'}</DropdownMenuItem>
        {website && /^https?:\/\//i.test(website) && <DropdownMenuItem asChild><a href={website} target="_blank" rel="noopener noreferrer"><ExternalLink aria-hidden="true" />Visit website</a></DropdownMenuItem>}
        {organizationId && <DropdownMenuItem asChild><Link href={`/hq-x7k4/organizations/${organizationId}`}><Building2 aria-hidden="true" />Open organization</Link></DropdownMenuItem>}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => window.print()}><Printer aria-hidden="true" />Print</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
