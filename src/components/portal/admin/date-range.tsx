'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/portal/utils';

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (s: string) => new Date(`${s}T00:00:00Z`);
const fmt = (s: string) => utc(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/** Presets, computed from today's UTC date so the result matches what the server uses. */
function presets(today: string) {
  const t = utc(today);
  const back = (n: number) => iso(new Date(t.getTime() - (n - 1) * DAY));
  const monthStart = iso(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 1)));
  const lastStart = iso(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() - 1, 1)));
  const lastEnd = iso(new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 0)));
  return [
    { id: '7', label: 'Last 7 days', from: back(7), to: today }, { id: '30', label: 'Last 30 days', from: back(30), to: today }, { id: '90', label: 'Last 90 days', from: back(90), to: today },
    { id: 'mtd', label: 'This month', from: monthStart, to: today }, { id: 'lm', label: 'Last month', from: lastStart, to: lastEnd },
  ] as const;
}

/** Date range controls for the overview: a real month calendar (click a start and an end day) and quick presets. Applying pushes ?from=&to= so the server renders the new range. */
export function DateRangeControls({ from, to, today, onChange }: { from: string; to: string; today: string; onChange?: (from: string, to: string) => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [calOpen, setCalOpen] = useState(false);
  const [presetOpen, setPresetOpen] = useState(false);
  const [a, setA] = useState<string | null>(from || null);
  const [b, setB] = useState<string | null>(to || null);
  const [view, setView] = useState(() => { const d = utc(to || today); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });
  const [dir, setDir] = useState(1);
  const list = useMemo(() => presets(today), [today]);
  const active = list.find((p) => p.from === from && p.to === to);

  const go = (f: string, t: string) => (onChange ? onChange(f, t) : start(() => router.push(`${pathname}?from=${f}&to=${t}`, { scroll: false })));

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(view.y, view.m, 1));
    const pad = first.getUTCDay();
    const n = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
    return [...Array<null>(pad).fill(null), ...Array.from({ length: n }, (_, i) => iso(new Date(Date.UTC(view.y, view.m, i + 1))))];
  }, [view]);

  const pick = (d: string) => {
    if (!a || (a && b)) { setA(d); setB(null); return; }
    if (d < a) { setB(a); setA(d); } else setB(d);
  };
  const lo = a && b ? (a < b ? a : b) : a;
  const hi = a && b ? (a < b ? b : a) : a;
  const move = (n: number) => { setDir(n); setView((v) => { const d = new Date(Date.UTC(v.y, v.m + n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; }); };
  const title = new Date(Date.UTC(view.y, view.m, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const trigger = 'inline-flex h-11 items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 text-sm text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:shadow data-[state=open]:border-cyan-300 data-[state=open]:ring-2 data-[state=open]:ring-cyan-100';

  return (
    <>
      <Popover open={calOpen} onOpenChange={(o) => { setCalOpen(o); if (o) { setA(from || null); setB(to || null); const d = utc(to || today); setView({ y: d.getUTCFullYear(), m: d.getUTCMonth() }); } }}>
        <PopoverTrigger asChild>
          <button type="button" className={cn(trigger, pending && 'opacity-70')} aria-label="Choose a date range">
            <CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-500" />{from || to ? `${from ? fmt(from) : 'Start'} – ${to ? fmt(to) : 'Today'}` : 'All dates'}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[320px] p-4">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => move(-1)} aria-label="Previous month" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"><ChevronLeft className="h-4 w-4" /></button>
            <p className="text-sm font-semibold text-slate-900">{title}</p>
            <button type="button" onClick={() => move(1)} aria-label="Next month" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium uppercase text-slate-400">{DOW.map((d) => <span key={d}>{d}</span>)}</div>
          <div className="relative mt-1 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div key={`${view.y}-${view.m}`} initial={{ opacity: 0, x: dir * 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -24 }} transition={{ duration: 0.2 }} className="grid grid-cols-7 gap-y-1">
                {cells.map((d, i) => {
                  if (!d) return <span key={`e${i}`} />;
                  const future = d > today;
                  const inside = lo && hi && d >= lo && d <= hi;
                  const edge = d === lo || d === hi;
                  return (
                    <button key={d} type="button" disabled={future} onClick={() => pick(d)}
                      className={cn('h-9 text-sm transition-colors', inside ? 'bg-cyan-50 text-cyan-700' : 'text-slate-700 hover:bg-slate-100', edge && '!bg-cyan-600 font-semibold !text-white', d === lo && hi !== lo && 'rounded-l-full', d === hi && hi !== lo && 'rounded-r-full', !inside && 'rounded-full', d === lo && d === hi && 'rounded-full', future && 'cursor-not-allowed text-slate-300 hover:bg-transparent', d === today && !edge && 'font-bold ring-1 ring-inset ring-cyan-300')}>
                      {Number(d.slice(8))}
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">{lo ? `${fmt(lo)}${hi && hi !== lo ? ` – ${fmt(hi)}` : ''}` : 'Pick a start day'}{a && !b ? ' · pick an end day' : ''}</p>
            <button type="button" disabled={!lo} onClick={() => { go(lo!, hi ?? lo!); setCalOpen(false); }} className="rounded-full bg-cyan-600 px-4 py-1.5 text-xs font-semibold text-white transition-all hover:bg-cyan-500 disabled:opacity-50">Apply</button>
          </div>
        </PopoverContent>
      </Popover>

      <Popover open={presetOpen} onOpenChange={setPresetOpen}>
        <PopoverTrigger asChild>
          <button type="button" className={cn(trigger, 'px-5')} aria-label="Choose a quick range">{active?.label ?? (from || to ? 'Custom range' : 'All time')}<ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" /></button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-52 p-1.5">
          {onChange && (
            <button type="button" onClick={() => { onChange('', ''); setPresetOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100">
              All time{!from && !to && <Check aria-hidden="true" className="h-4 w-4 text-cyan-600" />}
            </button>
          )}
          {list.map((p) => (
            <button key={p.id} type="button" onClick={() => { go(p.from, p.to); setPresetOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100">
              {p.label}{active?.id === p.id && <Check aria-hidden="true" className="h-4 w-4 text-cyan-600" />}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    </>
  );
}

/** One date, in the same calendar. With `name` it posts with the surrounding form. */
export function DateField({ name, value, defaultValue = '', onChange, max, min, label, clearable }: { clearable?: boolean; name?: string; value?: string; defaultValue?: string; onChange?: (v: string) => void; max?: string; min?: string; label: string }) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const [open, setOpen] = useState(false);
  const start = () => { const d = current ? utc(current) : new Date(); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; };
  const [view, setView] = useState(start);
  const pad = new Date(Date.UTC(view.y, view.m, 1)).getUTCDay();
  const count = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const move = (n: number) => setView((v) => { const d = new Date(Date.UTC(v.y, v.m + n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });
  const set = (d: string) => { setOwn(d); onChange?.(d); setOpen(false); };
  const arrow = 'flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100';
  return (
    <>
      {name && <input type="hidden" name={name} value={current} />}
      <Popover open={open} onOpenChange={(o) => { setOpen(o); if (o) setView(start()); }}>
        <PopoverTrigger asChild>
          <button type="button" aria-label={`${label}: ${current ? fmt(current) : 'not set'}`} className="flex h-11 w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-left text-sm text-slate-900 outline-none transition-all hover:border-slate-300 data-[state=open]:border-cyan-400 data-[state=open]:ring-4 data-[state=open]:ring-cyan-100">
            <CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-500" /><span className={cn('flex-1', !current && 'text-slate-400')}>{current ? fmt(current) : 'Pick a date'}</span><ChevronDown aria-hidden="true" className="h-4 w-4 text-slate-400" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[300px] p-4">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => move(-1)} aria-label="Previous month" className={arrow}><ChevronLeft className="h-4 w-4" /></button>
            <p className="text-sm font-semibold text-slate-900">{new Date(Date.UTC(view.y, view.m, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
            <button type="button" onClick={() => move(1)} aria-label="Next month" className={arrow}><ChevronRight className="h-4 w-4" /></button>
          </div>
          <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium uppercase text-slate-400">{DOW.map((d) => <span key={d}>{d}</span>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-y-1">
            {Array.from({ length: pad }, (_, i) => <span key={`e${i}`} />)}
            {Array.from({ length: count }, (_, i) => {
              const d = iso(new Date(Date.UTC(view.y, view.m, i + 1)));
              const off = (!!max && d > max) || (!!min && d < min);
              return <button key={d} type="button" disabled={off} onClick={() => set(d)} aria-pressed={d === current} className={cn('h-9 rounded-full text-sm text-slate-700 transition-colors hover:bg-slate-100', d === current && '!bg-cyan-600 font-semibold !text-white', off && 'cursor-not-allowed text-slate-300 hover:bg-transparent')}>{i + 1}</button>;
            })}
          </div>
          {clearable && current && <button type="button" onClick={() => set('')} className="mt-2 text-xs font-semibold text-slate-500 hover:text-rose-600">Clear date</button>}
        </PopoverContent>
      </Popover>
    </>
  );
}
