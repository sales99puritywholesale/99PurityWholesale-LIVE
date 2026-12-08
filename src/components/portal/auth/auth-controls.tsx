'use client';

import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';
import { useFormStatus } from 'react-dom';

export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input {...props} type={show ? 'text' : 'password'} className={`${props.className ?? ''} pr-12`} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}
        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-cyan-700">
        {show ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
      </button>
    </span>
  );
}

export function SubmitButton({ label, disabled }: { label: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2BB0C0] to-[#0B6F7B] text-[15px] font-semibold text-white shadow-[0_10px_26px_rgba(11,111,123,0.35)] transition-all hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60">
      {label}
      {pending ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
    </button>
  );
}
