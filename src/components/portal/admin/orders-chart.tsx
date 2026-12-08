'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useId, useMemo, useState } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;
export type OrderPoint = { day: string; orders: number };

const niceMax = (v: number) => (v <= 4 ? 4 : Math.ceil(v / 4) * 4);

/** Smooth area chart of orders placed per day. The line draws in, the area fades in, hovering shows the exact day. */
export function OrderChart({ points }: { points: readonly OrderPoint[] }) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 220, L = 34, R = 12, T = 14, B = 26;
  const max = niceMax(Math.max(...points.map((p) => p.orders), 0));
  const x = (i: number) => L + (points.length <= 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (points.length - 1));
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const d = useMemo(() => {
    const pts = points.map((p, i) => [x(i), y(p.orders)] as const);
    if (pts.length < 2) return '';
    let s = `M${pts[0]![0]},${pts[0]![1]}`;
    for (let i = 1; i < pts.length; i++) { const [px, py] = pts[i - 1]!, [cx, cy] = pts[i]!, mx = (px + cx) / 2; s += ` C${mx},${py} ${mx},${cy} ${cx},${cy}`; }
    return s;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, max]);
  const area = d ? `${d} L${x(points.length - 1)},${H - B} L${x(0)},${H - B} Z` : '';
  const ticks = [0, 1, 2, 3, 4].map((i) => (max * i) / 4);
  const labelIdx = [...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (points.length - 1))))];
  const label = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const h = hover === null ? null : points[hover];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Orders placed per day" onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(points.length - 1, Math.round(((px - L) / (W - L - R)) * (points.length - 1)))));
        }}>
        <defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6366f1" stopOpacity="0.28" /><stop offset="1" stopColor="#6366f1" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e8edf3" strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7b8794">{t}</text>
          </g>
        ))}
        {labelIdx.map((i, k) => points[i] && <text key={k} x={x(i)} y={H - 6} textAnchor={labelIdx.length === 1 ? 'middle' : k === 0 ? 'start' : k === labelIdx.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#7b8794">{label(points[i]!.day)}</text>)}
        <motion.path d={area} fill={`url(#${id}a)`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.5 }} />
        <motion.path d={d} fill="none" stroke="#6366f1" strokeWidth="2.2" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: EASE }} />
        {points.length === 1 && <circle cx={x(0)} cy={y(points[0]!.orders)} r="5" fill="#fff" stroke="#6366f1" strokeWidth="2.5" />}
        {h && hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#cbd5e1" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(h.orders)} r="4.5" fill="#fff" stroke="#6366f1" strokeWidth="2" />
          </g>
        )}
      </svg>
      {h && hover !== null && (
        <div className="pointer-events-none absolute top-0 z-10 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg" style={{ left: `${Math.min(Math.max((x(hover) / W) * 100, 12), 88)}%`, transform: 'translateX(-50%)' }}>
          <p className="font-semibold text-slate-900">{label(h.day)}</p>
          <p className="mt-0.5 text-indigo-600">{h.orders} order{h.orders === 1 ? '' : 's'}</p>
        </div>
      )}
    </div>
  );
}
