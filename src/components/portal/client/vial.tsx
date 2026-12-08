'use client';

import { useId } from 'react';

/** Breaks a product name into at most three label lines, at spaces and after hyphens or slashes. */
export function labelLines(name: string, width = 11): string[] {
  const words = name.toUpperCase().match(/[^\s\-/+]+[\-/+]?|[\-/+]/g) ?? [name.toUpperCase()];
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    const glue = last && /[\-/]$/.test(last) ? '' : ' ';
    if (last && (last + glue + w).length <= width) lines[lines.length - 1] = last + glue + w;
    else lines.push(w);
  }
  return lines.length > 3 ? [...lines.slice(0, 2), `${lines[2]!.slice(0, width - 1)}…`] : lines;
}

/** A drawn vial (or pill bottle for capsules) with the product's name on its label, for products that have no photograph. */
export function Vial({ name, spec, className }: { name: string; spec?: string; className?: string }) {
  const id = useId().replace(/:/g, '');
  const lines = labelLines(name);
  const size = Math.min(13, 84 / (Math.max(...lines.map((l) => l.length), 1) * 0.66));
  // capsule products are drawn as a pill bottle: wider, with a screw cap
  const capsules = /capsule/i.test(name);
  const body = capsules
    ? 'M62 56 H138 V66 C138 70 158 74 158 90 V208 C158 218 150 224 140 224 H60 C50 224 42 218 42 208 V90 C42 74 62 70 62 66 Z'
    : 'M80 48 H120 V62 C120 68 150 70 150 88 V208 C150 218 142 224 132 224 H68 C58 224 50 218 50 208 V88 C50 70 80 68 80 62 Z';
  const [x, w] = capsules ? [42, 116] : [50, 100];
  return (
    <svg viewBox="0 0 200 240" role="img" aria-label={`${name} ${capsules ? 'bottle' : 'vial'}`} className={className}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor="#cfdde8" /><stop offset="0.22" stopColor="#f8fcff" /><stop offset="0.7" stopColor="#e3eef6" /><stop offset="1" stopColor="#b9cbd9" /></linearGradient>
        <linearGradient id={`${id}c`} x1="0" x2="1"><stop offset="0" stopColor="#0e7490" /><stop offset="0.3" stopColor="#22d3ee" /><stop offset="1" stopColor="#0891b2" /></linearGradient>
        <linearGradient id={`${id}m`} x1="0" x2="1"><stop offset="0" stopColor="#9aa8b5" /><stop offset="0.35" stopColor="#f1f5f9" /><stop offset="1" stopColor="#8795a3" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" x2="1"><stop offset="0" stopColor="#e9eef3" /><stop offset="0.25" stopColor="#ffffff" /><stop offset="1" stopColor="#dde4eb" /></linearGradient>
      </defs>
      <ellipse cx="100" cy="226" rx="62" ry="7" fill="#0f172a" opacity="0.12" />
      {capsules ? (
        <>
          <rect x="58" y="22" width="84" height="34" rx="7" fill={`url(#${id}c)`} />
          {[70, 82, 94, 106, 118, 130].map((r) => <rect key={r} x={r - 1} y="28" width="2" height="22" fill="#ffffff" opacity="0.35" />)}
        </>
      ) : (
        <>
          <rect x="70" y="16" width="60" height="20" rx="6" fill={`url(#${id}c)`} />
          <rect x="73" y="34" width="54" height="14" rx="3" fill={`url(#${id}m)`} />
        </>
      )}
      <path d={body} fill={`url(#${id}g)`} stroke="#a9bccb" strokeWidth="1.2" />
      <rect x={x} y="96" width={w} height="106" fill={`url(#${id}l)`} />
      <rect x={x} y="96" width={w} height="8" fill={`url(#${id}c)`} />
      <text x="100" y="118" textAnchor="middle" fontSize="7.5" fontWeight="600" letterSpacing="0.6" fill="#64748b">99PURITY</text>
      {lines.map((l, i) => (
        <text key={i} x="100" y={146 - (lines.length - 1) * 6 + i * (size + 2)} textAnchor="middle" fontSize={size} fontWeight="800" fill="#0b0f14">{l}</text>
      ))}
      {spec && <text x="100" y="178" textAnchor="middle" fontSize="10" fontWeight="600" fill="#0e7490">{spec}</text>}
      <text x="100" y="193" textAnchor="middle" fontSize="6.5" letterSpacing="0.4" fill="#64748b">RESEARCH USE ONLY</text>
      <rect x={x + 9} y="80" width="7" height="136" rx="3.5" fill="#ffffff" opacity="0.5" />
    </svg>
  );
}
