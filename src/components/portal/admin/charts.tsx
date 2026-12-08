'use client';

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion';
import { useEffect, useId, useMemo, useState } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;
const money = (c: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(c / 100);
const axis = (c: number) => (c >= 1_000_00 ? `$${+(c / 100_000).toFixed(1)}K` : `$${Math.round(c / 100)}`);

export type TrendPoint = { day: string; invoiced_cents: number; collected_cents: number };

const niceMax = (v: number) => {
  if (v <= 0) return 100_00;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
};

/** Smooth two-line area chart (invoiced and collected per day). The lines draw in, the areas fade in, hovering shows the exact day. */
export function TrendChart({ points }: { points: readonly TrendPoint[] }) {
  const id = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 220, L = 46, R = 12, T = 12, B = 26;
  const max = niceMax(Math.max(...points.map((p) => Math.max(p.invoiced_cents, p.collected_cents)), 0));
  const x = (i: number) => L + (points.length <= 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (points.length - 1));
  const y = (v: number) => T + (H - T - B) * (1 - v / max);

  const geo = useMemo(() => {
    const path = (key: 'invoiced_cents' | 'collected_cents') => {
      const pts = points.map((p, i) => [x(i), y(p[key])] as const);
      if (pts.length < 2) return '';
      let d = `M${pts[0]![0]},${pts[0]![1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [px, py] = pts[i - 1]!, [cx, cy] = pts[i]!, mx = (px + cx) / 2;
        d += ` C${mx},${py} ${mx},${cy} ${cx},${cy}`;
      }
      return d;
    };
    return { inv: path('invoiced_cents'), col: path('collected_cents') };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, max]);

  const area = (d: string) => (d ? `${d} L${x(points.length - 1)},${H - B} L${x(0)},${H - B} Z` : '');
  const ticks = [0, 1, 2, 3].map((i) => (max * i) / 3);
  const labelIdx = [...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (points.length - 1))))];
  const label = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const h = hover === null ? null : points[hover];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Invoiced and collected per day"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(points.length - 1, Math.round(((px - L) / (W - L - R)) * (points.length - 1)))));
        }}>
        <defs>
          <linearGradient id={`${id}i`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b82f6" stopOpacity="0.28" /><stop offset="1" stopColor="#3b82f6" stopOpacity="0" /></linearGradient>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22c55e" stopOpacity="0.22" /><stop offset="1" stopColor="#22c55e" stopOpacity="0" /></linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e8edf3" strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7b8794">{axis(t)}</text>
          </g>
        ))}
        {labelIdx.map((i, k) => points[i] && <text key={k} x={x(i)} y={H - 6} textAnchor={labelIdx.length === 1 ? 'middle' : k === 0 ? 'start' : k === labelIdx.length - 1 ? 'end' : 'middle'} fontSize="11" fill="#7b8794">{label(points[i]!.day)}</text>)}
        <motion.path d={area(geo.inv)} fill={`url(#${id}i)`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.5 }} />
        <motion.path d={area(geo.col)} fill={`url(#${id}c)`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.6 }} />
        <motion.path d={geo.inv} fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: EASE }} />
        <motion.path d={geo.col} fill="none" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, delay: 0.1, ease: EASE }} />
        {points.length === 1 && (
          <g pointerEvents="none">
            <circle cx={x(0)} cy={y(points[0]!.invoiced_cents)} r="5" fill="#fff" stroke="#2563eb" strokeWidth="2.5" />
            <circle cx={x(0)} cy={y(points[0]!.collected_cents)} r="5" fill="#fff" stroke="#22c55e" strokeWidth="2.5" />
          </g>
        )}
        {h && hover !== null && (
          <g pointerEvents="none">
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#cbd5e1" />
            <circle cx={x(hover)} cy={y(h.invoiced_cents)} r="4" fill="#fff" stroke="#2563eb" strokeWidth="2" />
            <circle cx={x(hover)} cy={y(h.collected_cents)} r="4" fill="#fff" stroke="#22c55e" strokeWidth="2" />
          </g>
        )}
      </svg>
      {h && hover !== null && (
        <div className="pointer-events-none absolute top-0 z-10 rounded-xl border border-portal-border bg-white px-3 py-2 text-xs shadow-lg" style={{ left: `${Math.min(Math.max((x(hover) / W) * 100, 14), 86)}%`, transform: 'translateX(-50%)' }}>
          <p className="font-semibold text-portal-text">{label(h.day)}</p>
          <p className="mt-0.5 text-blue-600">Invoiced {money(h.invoiced_cents)}</p>
          <p className="text-green-600">Collected {money(h.collected_cents)}</p>
        </div>
      )}
    </div>
  );
}

export type DonutSlice = { label: string; cents: number; color: string };

/** Donut with animated segments; the centre shows the total. Slices with no money are skipped. */
export function AgingDonut({ slices, centre, caption }: { slices: readonly DonutSlice[]; centre: string; caption: string }) {
  const reduce = useReducedMotion();
  const total = slices.reduce((s, x) => s + x.cents, 0);
  const R = 70, C = 2 * Math.PI * R, GAP = 3;
  let acc = 0;
  return (
    <svg viewBox="0 0 190 190" className="h-44 w-44 shrink-0" role="img" aria-label={`${caption}: ${centre}`}>
      <circle cx="95" cy="95" r={R} fill="none" stroke="#eef2f6" strokeWidth="20" />
      <g transform="rotate(-90 95 95)">
        {total > 0 && slices.filter((s) => s.cents > 0).map((s, i) => {
          const share = (s.cents / total) * C;
          const len = Math.max(share - (slices.filter((x) => x.cents > 0).length > 1 ? GAP : 0), 1.5);
          const off = -acc;
          acc += (s.cents / total) * C;
          return (
            <motion.circle key={s.label} cx="95" cy="95" r={R} fill="none" stroke={s.color} strokeWidth="20"
              strokeDashoffset={off} initial={reduce ? false : { strokeDasharray: `0 ${C}` }} animate={{ strokeDasharray: `${len} ${C - len}` }} transition={{ duration: 1, delay: 0.15 + i * 0.12, ease: EASE }} />
          );
        })}
      </g>
      <text x="95" y="93" textAnchor="middle" fontSize="20" fontWeight="700" fill="#17212B">{centre}</text>
      <text x="95" y="112" textAnchor="middle" fontSize="12" fill="#687582">{caption}</text>
    </svg>
  );
}

/**
 * Speedometer-style gauge (approval rate). On load the tick marks sweep from zero up to the value and the number counts up in step.
 * Wide 200-degree-free half dial: 41 ticks, colour running from green through yellow to orange. Reduced motion shows the final state at once.
 */
export function TickGauge({ percent, target, label }: { percent: number; target?: number; label?: string }) {
  const reduce = useReducedMotion();
  const value = Math.min(Math.max(percent, 0), 100);
  const N = 41;
  const CX = 200, CY = 178, R1 = 172, R2 = 138;
  const p = useMotionValue(reduce ? value : 0);
  const [lit, setLit] = useState(reduce ? Math.round((value / 100) * (N - 1)) + (value > 0 ? 1 : 0) : 0);
  const text = useTransform(p, (v) => `${Math.round(v)}%`);
  useMotionValueEvent(p, 'change', (v) => setLit(v <= 0 ? 0 : Math.min(N, Math.floor((v / 100) * (N - 1)) + 1)));
  useEffect(() => {
    if (reduce) { p.set(value); return; }
    const c = animate(p, value, { duration: 2.2, delay: 0.25, ease: [0.22, 1, 0.36, 1] });
    return () => c.stop();
  }, [value, reduce, p]);
  const hue = (i: number) => `hsl(${150 - (i / (N - 1)) * 105} 68% 50%)`;
  const goal = Math.PI + ((target ?? 0) / 100) * Math.PI;
  return (
    <svg viewBox="0 0 400 200" className="mx-auto h-auto w-full max-w-[300px]" role="img" aria-label={label ?? `Approval rate ${value}%, target ${target}%`}>
      {Array.from({ length: N }, (_, i) => {
        const a = Math.PI + (i / (N - 1)) * Math.PI;
        const on = i < lit;
        return (
          <line key={i} x1={CX + Math.cos(a) * R2} y1={CY + Math.sin(a) * R2} x2={CX + Math.cos(a) * R1} y2={CY + Math.sin(a) * R1} strokeWidth="8" strokeLinecap="round"
            stroke={on ? hue(i) : '#e6ebf1'} style={{ transition: 'stroke 160ms ease-out' }} />
        );
      })}
      {target !== undefined && <line x1={CX + Math.cos(goal) * (R2 - 14)} y1={CY + Math.sin(goal) * (R2 - 14)} x2={CX + Math.cos(goal) * (R2 - 4)} y2={CY + Math.sin(goal) * (R2 - 4)} stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />}
      <motion.text x={CX} y={CY - 4} textAnchor="middle" fontSize="44" fontWeight="800" fill="#17212B" fontFamily="var(--font-portal-heading), sans-serif">{text}</motion.text>
    </svg>
  );
}
