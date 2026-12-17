import { getTranslations } from 'next-intl/server';
import { ArrowRight, Package, Rocket, MonitorSmartphone, TrendingUp, Tag, Truck, CreditCard, Megaphone, Search, PenTool } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { routing } from '@/i18n/routing';
import { CardGrid, card, Eyebrow, SplitHeading, WRAP, SECTION, h2 } from '@/components/home/page-kit';

/**
 * The "Related Services" card grid that every template service page ends with,
 * for the service pages that have their own dedicated route and so do not get it
 * from the template.
 *
 * Two deliberate differences from the template's version:
 *
 * 1. Cards carry an icon and the service title only, with no blurb. The blurbs on
 *    the template come from each service's registry entry; the dedicated pages have
 *    no such entry, and writing new ones would mean inventing marketing copy for
 *    pages whose content is owner-approved. A title is navigation, not a claim.
 *
 * 2. Nothing in this block renders as a heading, neither the section label nor the
 *    card titles. The dedicated pages have owner-approved heading counts, and this
 *    block is navigation that sits outside that structure, so it borrows the
 *    template's styling and animation while staying out of the document outline.
 */

const ICONS: Record<string, typeof Package> = {
  dropshipping: Truck,
  'launch-support': Rocket,
  'website-development': MonitorSmartphone,
  'sales-distribution': TrendingUp,
  'private-label': Tag,
  'fulfillment-consulting': Package,
  'payment-processing': CreditCard,
  'peptide-advertising': Megaphone,
  'seo-geo-aeo': Search,
  'label-design': PenTool,
};

const ALL = Object.keys(ICONS);

export default async function RelatedServices({
  locale,
  current,
  seen,
  max = 3,
}: {
  locale: string;
  /** Slug of the page rendering this, so it never links to itself. */
  current: string;
  /**
   * The page's link ledger. Any service already linked in the body copy is skipped,
   * so the grid never repeats a destination the prose already points at.
   */
  seen?: Set<string>;
  max?: number;
}) {
  const t = await getTranslations({ locale, namespace: 'Services' });
  const isEs = locale === 'es';
  // localePrefix is 'as-needed', so only a non-default locale is passed through.
  const linkLocale = locale === routing.defaultLocale ? undefined : locale;

  const picks = ALL.filter(
    (slug) => slug !== current && !seen?.has(`/services/${slug}`)
  ).slice(0, max);

  if (picks.length === 0) return null;

  return (
    <section className={SECTION}>
      <div className={WRAP}>
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <Eyebrow className="mb-5">{isEs ? 'Explorar' : 'Explore'}</Eyebrow>
            <SplitHeading as="p" text={isEs ? 'Servicios Relacionados' : 'Related Services'} className={h2} />
          </div>
        </div>
        <CardGrid cols={3}>
        {picks.map((slug) => {
          const Icon = ICONS[slug] || Package;
          return (
            <Link
              key={slug}
              href={`/services/${slug}` as never}
              locale={linkLocale as never}
              data-reveal
              className={`${card} group flex flex-col gap-5 p-7 transition-colors duration-300 hover:border-[#4FC3D0]`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F5FA] text-[#0B6F7B]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-[1.2rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0F14]">
                {t(`items.${slug}.title`)}
              </p>
              <div className="mt-auto flex items-center gap-2 text-[13px] font-medium text-[#0B0F14]/60 transition-colors group-hover:text-[#0B0F14]">
                {isEs ? 'Más Información' : 'Learn More'} <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
        </CardGrid>
      </div>
    </section>
  );
}
