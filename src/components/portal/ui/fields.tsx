'use client';

import { Upload } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/portal/utils';

/** A file chooser drawn in the portal's style (the native button is hidden but still does the work). */
export function FileField({ onChange, className, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [name, setName] = useState('');
  return (
    <label className={cn('relative flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2 text-sm transition-colors focus-within:border-cyan-400 focus-within:ring-4 focus-within:ring-cyan-100 hover:border-cyan-300 hover:bg-cyan-50/40', className)}>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700"><Upload aria-hidden="true" className="h-3.5 w-3.5" />Choose file</span>
      <span className="truncate text-slate-500">{name || 'No file chosen'}</span>
      <input {...props} type="file" onChange={(e) => { setName(e.target.files?.[0]?.name ?? ''); onChange?.(e); }} className="absolute inset-0 cursor-pointer opacity-0" />
    </label>
  );
}

/** Free text with one-click suggestions, in place of the browser's own suggestion list. */
export function SuggestField({ suggestions, labelFor, ...props }: InputHTMLAttributes<HTMLInputElement> & { suggestions: readonly string[]; labelFor?: Readonly<Record<string, string>> }) {
  const [value, setValue] = useState('');
  return (
    <>
      <input {...props} value={value} onChange={(e) => setValue(e.target.value)} />
      <span className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
        {suggestions.map((s) => <button key={s} type="button" aria-pressed={value === s} onClick={() => setValue(s)} className={cn('rounded-full px-3 py-1 text-xs font-semibold transition-colors', value === s ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-cyan-50 hover:text-cyan-700')}>{labelFor?.[s] ?? s}</button>)}
      </span>
    </>
  );
}
