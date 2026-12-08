'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';

const money = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(c / 100);
const short = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(c / 100);
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Order value per day as a smooth area, coloured as the admin charts are; the line draws in and hovering shows the exact day. */
export function SpendChart({ points }: { points: readonly { day: string; cents: number }[] }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const W = 700, H = 240, L = 52, R = 10, T = 12, B = 26;
  const max = Math.max(...points.map((p) => p.cents), 10000);
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(points.length - 1, 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const line = points.map((p, i) => (i === 0 ? `M${x(0)},${y(p.cents)}` : `C${(x(i - 1) + x(i)) / 2},${y(points[i - 1]!.cents)} ${(x(i - 1) + x(i)) / 2},${y(p.cents)} ${x(i)},${y(p.cents)}`)).join(' ');
  const labels = [...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (points.length - 1))))];
  const h = hover === null ? null : points[hover];
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Order value per day" onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.max(0, Math.min(points.length - 1, Math.round(((((e.clientX - r.left) / r.width) * W - L) / (W - L - R)) * (points.length - 1)))));
        }}>
        <defs><linearGradient id="spend-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6366f1" stopOpacity="0.28" /><stop offset="1" stopColor="#6366f1" stopOpacity="0" /></linearGradient></defs>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W - R} y1={y(max * f)} y2={y(max * f)} stroke="#e8edf3" strokeDasharray={f === 0 ? undefined : '3 4'} />
            <text x={L - 8} y={y(max * f) + 4} textAnchor="end" fontSize="11" fill="#7b8794">{short(max * f)}</text>
          </g>
        ))}
        {labels.map((i, k) => points[i] && <text key={i} x={x(i)} y={H - 6} textAnchor={k === 0 ? 'start' : k === labels.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#7b8794">{day(points[i]!.day)}</text>)}
        <motion.path d={`${line} L${x(points.length - 1)},${H - B} L${x(0)},${H - B} Z`} fill="url(#spend-area)" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.5 }} />
        <motion.path d={line} fill="none" stroke="#6366f1" strokeWidth="2.4" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }} />
        {h && hover !== null && <circle cx={x(hover)} cy={y(h.cents)} r="4.5" fill="#fff" stroke="#6366f1" strokeWidth="2.4" pointerEvents="none" />}
      </svg>
      {h && hover !== null && (
        <div className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg" style={{ left: `${Math.min(Math.max((x(hover) / W) * 100, 12), 88)}%` }}>
          <p className="font-semibold text-slate-900">{day(h.day)}</p>
          <p className="text-indigo-600">{money(h.cents)}</p>
        </div>
      )}
    </div>
  );
}
