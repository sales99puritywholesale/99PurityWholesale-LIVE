import Link from 'next/link';
import { cn } from '@/lib/portal/utils';

const TABS = [
  { id: 'onboarding', label: 'Onboarding', href: '/hq-x7k4/fulfillment' },
  { id: 'orders', label: 'Orders', href: '/hq-x7k4/fulfillment/orders' },
  { id: 'gates', label: 'Compliance Gates', href: '/hq-x7k4/fulfillment/gates' },
] as const;

/** The three sections of Fulfillment, shown at the top of each one. Each tab is its own page, so this is plain links. */
export function FulfillmentTabs({ active }: { active: (typeof TABS)[number]['id'] }) {
  return (
    <nav aria-label="Fulfillment sections" className="mb-5 flex flex-wrap gap-x-1 border-b border-slate-200">
      {TABS.map((t) => (
        <Link key={t.id} href={t.href} prefetch={false} aria-current={active === t.id ? 'page' : undefined}
          className={cn('relative px-4 py-3 text-sm font-medium transition-colors', active === t.id ? 'text-cyan-700' : 'text-slate-600 hover:text-slate-900')}>
          {t.label}
          {active === t.id && <span aria-hidden="true" className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-cyan-500" />}
        </Link>
      ))}
    </nav>
  );
}
