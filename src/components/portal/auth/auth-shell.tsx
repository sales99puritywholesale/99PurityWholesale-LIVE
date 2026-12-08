import { BarChart3, Boxes, Package } from 'lucide-react';
import { DM_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import Link from 'next/link';
import { SwapArrival, SwapButton } from './swap-link';
import type { CSSProperties, ReactNode } from 'react';

// the sign-in pages wear the homepage's type (Absans headings, Archia text, DM Sans wordmark); inside the portal the portal fonts stay
const heading = localFont({ src: '../../../../public/fonts/absans.woff2', variable: '--font-portal-heading', display: 'swap' });
const body = localFont({ src: '../../../../public/fonts/archia.woff2', variable: '--font-portal-body', display: 'swap' });
const wordmark = DM_Sans({ subsets: ['latin'], display: 'swap' });

/** When an element starts its entrance. */
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/** The homepage's navigation wordmark, as text. */
function Wordmark({ dark, className }: { dark?: boolean; className: string }) {
  return (
    <span className={`${wordmark.className} whitespace-nowrap font-medium tracking-[-0.045em] ${dark ? 'text-white' : 'text-[#0B0F14]'} ${className}`}>
      99Purity <span className={`font-light ${dark ? 'text-white/50' : 'text-black/50'}`}>Wholesale</span>
    </span>
  );
}

/** Flowing ribbons of light behind the dark panel. Decoration only; the drift stops for people who ask for reduced motion. */
function Waves() {
  const ribbons = [
    ['M-80 560 C 120 380, 300 640, 520 480 S 820 240, 1060 320', 70, 0.22, '#0B6F7B'],
    ['M-80 610 C 160 450, 280 600, 500 520 S 840 300, 1060 230', 28, 0.55, '#2BB0C0'],
    ['M-80 540 C 100 430, 330 660, 560 500 S 800 360, 1060 420', 120, 0.14, '#4FC3D0'],
    ['M-80 600 C 150 500, 300 560, 520 530 S 860 330, 1060 260', 3, 0.95, '#C8F4F8'],
    ['M-80 650 C 200 520, 360 720, 600 560 S 860 440, 1060 470', 2, 0.55, '#9BE3EA'],
  ] as const;
  return (
    <svg aria-hidden="true" viewBox="0 0 1000 900" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="auth-fade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.25" />
        </linearGradient>
        <mask id="auth-mask" maskUnits="userSpaceOnUse" x="-200" y="0" width="1400" height="900"><rect x="-200" width="1400" height="900" fill="url(#auth-fade)" /></mask>
      </defs>
      <g mask="url(#auth-mask)">
        {ribbons.map(([d, width, opacity, color], i) => (
          <g key={d} className="portal-wave" style={{ animationDelay: `${i * -3.5}s`, animationDuration: `${13 + i * 2}s` }}>
            <path d={d} pathLength={1} className="auth-draw" fill="none" stroke={color} strokeWidth={width} strokeOpacity={opacity} strokeLinecap="round" style={{ ...delay(450 + i * 140), filter: width > 20 ? `blur(${width / 4}px)` : `drop-shadow(0 0 8px ${color})` }} />
          </g>
        ))}
      </g>
    </svg>
  );
}

const FEATURES = [[Package, 'Orders &', 'Fulfillment'], [Boxes, 'Inventory', 'Management'], [BarChart3, 'Reports &', 'Commissions']] as const;

/** The frame of the sign-in pages: a dark slanted panel on the left (large screens only), the form on the right. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className={`${heading.variable} ${body.variable} font-portal-body grid min-h-screen bg-white lg:grid-cols-[1.08fr_1fr]`}>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <clipPath id="auth-slant" clipPathUnits="objectBoundingBox">
          <path d="M0.035 0 H0.965 C0.99 0 1 0.012 0.997 0.035 L0.912 0.965 C0.909 0.988 0.893 1 0.87 1 H0.035 C0.012 1 0 0.988 0 0.965 V0.035 C0 0.012 0.012 0 0.035 0 Z" />
        </clipPath>
      </svg>
      <section className="hidden lg:block">
        <div className="auth-reveal sticky top-0 h-screen p-2.5">
          <div className="relative flex h-full flex-col overflow-hidden bg-[radial-gradient(120%_80%_at_75%_55%,#0b2a33_0%,#0b0f14_62%)] text-white [clip-path:url(#auth-slant)]">
            <Waves />
            <header style={delay(550)} className="auth-down relative flex items-center justify-between gap-4 pl-10 pr-20 pt-8">
              <Wordmark dark className="text-xl" />
              <nav className="flex items-center gap-6 text-sm font-semibold">
                <Link href="/" prefetch={false} className="text-slate-200 transition-colors hover:text-[#4FC3D0]">Website</Link>
                <SwapButton className="rounded-full border border-white/60 px-5 py-2.5 transition-all hover:border-[#4FC3D0] hover:bg-[#4FC3D0] hover:text-[#0B0F14]" />
              </nav>
            </header>
            <div className="relative px-10 pt-[9vh]">
              <h2 style={delay(650)} className="auth-up font-portal-heading text-[clamp(40px,4.2vw,62px)] font-bold leading-[1.03] tracking-tight">Wholesale<br />Operations <span className="text-[#4FC3D0]">Portal</span></h2>
              <p style={delay(780)} className="auth-up mt-5 max-w-sm text-[17px] leading-relaxed text-slate-300">Manage orders, inventory, invoices, commissions and your wholesale business, all in one place.</p>
            </div>
            <ul className="relative mt-auto grid max-w-[82%] grid-cols-3 divide-x divide-white/15 px-6 pb-9">
              {FEATURES.map(([Icon, a, b], i) => (
                <li key={b} style={delay(950 + i * 130)} className="auth-up flex flex-col items-center gap-2 px-3 text-center text-sm text-slate-200">
                  <Icon aria-hidden="true" className="h-6 w-6 text-[#4FC3D0]" strokeWidth={1.6} />
                  <span>{a}<br />{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <SwapArrival />
      <section className="flex items-center justify-center px-6 py-10">
        <div className="auth-stagger w-full max-w-[420px]">
          <Wordmark className="auth-logo mb-8 block text-center text-[28px]" />
          {children}
        </div>
      </section>
    </main>
  );
}

export const AUTH_FIELD = 'h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[15px] text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-[#4FC3D0] focus:ring-4 focus:ring-[#4FC3D0]/20';
export const AUTH_LABEL = 'mb-1.5 block text-sm font-semibold text-slate-700';
