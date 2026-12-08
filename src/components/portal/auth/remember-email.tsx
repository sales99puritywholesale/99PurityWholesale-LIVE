'use client';

import { Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const KEY = '99pw:signin-email';

/** The e-mail field with "Remember my email": the address is kept in this browser only and filled in next time. The password is never stored here. */
export function RememberedEmail({ className, label }: { className: string; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && input.current && !input.current.value) { input.current.value = saved; setRemember(true); }
    } catch { /* storage blocked: nothing to remember */ }
  }, []);

  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const save = () => {
      try {
        if (remember && input.current?.value) localStorage.setItem(KEY, input.current.value.trim());
        else localStorage.removeItem(KEY);
      } catch { /* ignore */ }
    };
    form.addEventListener('submit', save);
    return () => form.removeEventListener('submit', save);
  }, [remember]);

  return (
    <>
      <label className="relative block">
        <span className="sr-only">{label}</span>
        <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
        <input ref={input} name="email" type="email" autoComplete="username" inputMode="email" required maxLength={254} placeholder="Enter your e-mail" className={`${className} pl-12`} />
      </label>
      {/* ordered last in the form by CSS, beside the other options */}
      <label className="order-3 flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Remember my email
      </label>
    </>
  );
}
