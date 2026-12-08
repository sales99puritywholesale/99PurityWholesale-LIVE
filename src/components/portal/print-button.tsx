'use client';

/** Opens the browser print window, which can also save a PDF. */
export function PrintButton({ label = 'Print / Save PDF', className = 'underline' }: { label?: string; className?: string }) {
  return <button type="button" onClick={() => window.print()} className={className}>{label}</button>;
}
