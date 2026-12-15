'use client';

import * as Flags from 'country-flag-icons/react/3x2';
import { useState } from 'react';
import { cn } from '@/lib/portal/utils';
import { dialOf, formatNational, nationalPattern, PHONE_COUNTRIES, splitPhone, type PhoneCountry } from '@/lib/portal/phone';
import { Select } from './ui/select';

const Flag = ({ code }: { code: PhoneCountry }) => {
  const Svg = Flags[code];
  return <Svg aria-hidden="true" className="h-4 w-6 shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/5" />;
};
const ICONS = Object.fromEntries(PHONE_COUNTRIES.map(([code]) => [code, <Flag key={code} code={code} />]));

/** A mobile number: pick the country (US first), then type the number. The form receives it whole, with the dialling code. */
export function PhoneField({ name = 'phone', id, defaultValue = '', className }: { name?: string; id?: string; defaultValue?: string; className?: string }) {
  const [{ country, national }, set] = useState(() => {
    const start = splitPhone(defaultValue);
    return { country: start.country, national: formatNational(start.country, start.rest) };
  });
  // a pasted "+44 …" picks its own country
  const type = (value: string) => {
    if (value.trim().startsWith('+') && value.replace(/\D/g, '').length > 4) {
      const p = splitPhone(value);
      set({ country: p.country, national: formatNational(p.country, p.rest) });
    } else set({ country, national: value.trim().startsWith('+') ? value : formatNational(country, value) });
  };
  return (
    <span className={cn('flex h-11 w-full items-stretch rounded-xl border border-slate-200 bg-white transition-shadow focus-within:border-cyan-400 focus-within:ring-4 focus-within:ring-cyan-100', className)}>
      <span className="w-[104px] shrink-0 [&>span]:h-full">
        <Select aria-label="Country code" value={country} icons={ICONS} onChange={(e) => { const next = e.target.value as PhoneCountry; set({ country: next, national: formatNational(next, national) }); }}
          className="h-full w-full rounded-l-[11px] border-0 border-r border-slate-200 bg-slate-50 px-2.5 text-sm font-semibold text-slate-700 [&>span]:overflow-visible [&>span>span.truncate]:sr-only">
          {PHONE_COUNTRIES.map(([code, label, dial]) => <option key={code} value={code}>{`${label} +${dial}`}</option>)}
        </Select>
      </span>
      <span aria-hidden="true" className="flex shrink-0 items-center pl-3 text-sm font-semibold text-slate-700">+{dialOf(country)}</span>
      <input id={id} aria-label="Mobile number" type="tel" inputMode="tel" autoComplete="tel-national" required value={national} onChange={(e) => type(e.target.value)}
        pattern={nationalPattern(country)} title={dialOf(country) === '1' ? 'Enter a 10-digit number' : 'Enter the number without the country code'}
        placeholder={dialOf(country) === '1' ? '(555) 555-5555' : 'Phone number'} className="h-full w-full min-w-0 rounded-r-xl bg-transparent px-2 text-sm text-slate-900 outline-none placeholder:text-slate-400" />
      <input type="hidden" name={name} value={national ? `+${dialOf(country)} ${national}` : ''} />
    </span>
  );
}
