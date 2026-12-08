'use client';

import { Download } from 'lucide-react';

/** Downloads the figures shown on the overview as a small CSV (built in the browser from what the page already rendered). */
export function ExportButton({ rows }: { rows: readonly (readonly [string, string | number])[] }) {
  const go = () => {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = ['Metric,Value', ...rows.map(([k, v]) => `${esc(k)},${esc(v)}`)].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `overview-${new Date().toISOString().slice(0, 10)}.csv` });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };
  return (
    <button type="button" onClick={go} className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-sky-500 px-6 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(6,182,212,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(6,182,212,0.45)] active:translate-y-0">
      <Download aria-hidden="true" className="h-4 w-4" /> Export
    </button>
  );
}
