'use client';

import { Check, ChevronDown } from 'lucide-react';
import { Children, isValidElement, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/portal/utils';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

type Option = { value: string; label: string; disabled: boolean };
const text = (n: ReactNode): string => Children.toArray(n).map((x) => (typeof x === 'string' || typeof x === 'number' ? String(x) : isValidElement<{ children?: ReactNode }>(x) ? text(x.props.children) : '')).join('');
function read(children: ReactNode): Option[] {
  return Children.toArray(children).flatMap((c) => {
    if (!isValidElement<{ value?: string | number; disabled?: boolean; children?: ReactNode }>(c)) return [];
    if (c.type !== 'option') return read(c.props.children);
    const label = text(c.props.children);
    return [{ value: String(c.props.value ?? label), label, disabled: !!c.props.disabled }];
  });
}

/**
 * The portal's dropdown. Takes the same <option> children and props as a native select, so it submits with forms; the list is drawn in the portal's own style.
 * onChange receives { target: { value } }.
 */
export function Select({ name, value, defaultValue, onChange, children, className, required, disabled, id, form, icons, shown, 'aria-label': ariaLabel }: {
  name?: string; value?: string | number; defaultValue?: string | number; onChange?: (e: { target: { value: string } }) => void; children: ReactNode;
  className?: string; required?: boolean; disabled?: boolean; id?: string; form?: string; 'aria-label'?: string;
  /** a small mark shown before an option's name, by option value */
  icons?: Readonly<Record<string, ReactNode>>;
  /** shorter text for the closed button, by option value; the list keeps the full names */
  shown?: Readonly<Record<string, string>>;
}) {
  const options = read(children);
  const [own, setOwn] = useState(defaultValue === undefined ? undefined : String(defaultValue));
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const wanted = value === undefined ? own : String(value);
  const current = options.find((o) => o.value === wanted) ?? options[0];
  const choose = (v: string) => { setOwn(v); setOpen(false); onChange?.({ target: { value: v } }); };
  const move = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(list.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };
  return (
    <span className="relative block">
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <button type="button" id={id} disabled={disabled} aria-label={ariaLabel ? `${ariaLabel}: ${current?.label ?? ''}` : undefined} aria-haspopup="listbox"
            className={cn(className ?? 'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900', 'flex items-center justify-between gap-2 text-left outline-none transition-all hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-60 data-[state=open]:border-cyan-400 data-[state=open]:ring-4 data-[state=open]:ring-cyan-100')}>
            <span className={cn('flex min-w-0 items-center gap-2', !current?.value && 'text-slate-400')}>{current && icons?.[current.value] && <span aria-hidden="true" className="shrink-0">{icons[current.value]}</span>}<span className="truncate">{current && (shown?.[current.value] ?? current.label)}</span></span>
            <ChevronDown aria-hidden="true" className={cn('h-4 w-4 shrink-0 text-slate-400 transition-transform', open && 'rotate-180')} />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="z-[60] w-auto min-w-[var(--radix-popover-trigger-width)] max-w-sm p-1.5"
          onOpenAutoFocus={(e) => { e.preventDefault(); (list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]') ?? list.current?.querySelector('button'))?.focus(); }}>
          <div ref={list} role="listbox" onKeyDown={move} className="max-h-64 overflow-y-auto">
            {options.map((o) => (
              <button key={o.value} type="button" role="option" aria-selected={o.value === current?.value} disabled={o.disabled} onClick={() => choose(o.value)}
                className={cn('flex w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-slate-100 focus:bg-slate-100 disabled:opacity-40', o.value === current?.value ? 'font-semibold text-cyan-700' : 'text-slate-700')}>
                <span className="flex items-center gap-2.5">{icons?.[o.value] && <span aria-hidden="true" className="shrink-0">{icons[o.value]}</span>}{o.label}</span>{o.value === current?.value && <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-600" />}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      {/* carries the value into the form, and lets the browser enforce "required" */}
      {name && <input name={name} form={form} value={current?.value ?? ''} required={required} disabled={disabled} onChange={() => undefined} tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 h-px w-px opacity-0" />}
    </span>
  );
}
