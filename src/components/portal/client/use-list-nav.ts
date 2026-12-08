'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { listHref, type ListQuery } from '@/lib/portal/commerce/list-query';

/** Moves a list's filters into the address bar, so the server returns that page. Typing in the search box waits briefly before asking. */
export function useListNav(organizationId: string, query: ListQuery) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [text, setText] = useState(query.q);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const move = (next: ListQuery) => start(() => router.replace(listHref(pathname ?? '', organizationId, next), { scroll: false }));
  // any change of filter starts again at the first page
  const go = (change: Partial<ListQuery>) => { clearTimeout(timer.current); move({ ...query, q: text, page: 1, ...change }); };
  const search = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => move({ ...query, q: value, page: 1 }), 350);
  };
  return { go, search, text, pending };
}

/** Saves rows as a CSV file; values that a spreadsheet would run as a formula are quoted as text. */
export function downloadCsv(name: string, rows: readonly (readonly string[])[]) {
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
