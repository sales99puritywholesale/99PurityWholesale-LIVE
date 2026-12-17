import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { PageShell, PageHero, Section, PillButton, WRAP } from '@/components/home/page-kit';
import ProseSection from '@/components/services/ProseSection';
import { SectionLead, TopicGrid, TopicCard, DarkPanel, heroFacts } from '@/components/services/SectionKit';
import RelatedServices from '@/components/services/RelatedServices';
import ClosingBand from '@/components/services/ClosingBand';
import FaqSection from '@/components/shared/FaqSection';
import TrackedCta from '@/components/analytics/TrackedCta';
import { renderInlineLinks } from '@/lib/renderInlineLinks';
import { CONTENT, type Block, type PageCopy } from './content';

const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://99puritywholesale.com';
const PATH = '/services/seo-geo-aeo';
const PAGE_URL = `${BASE}${PATH}`;
const ES_URL = `${BASE}/es${PATH}`;

const EMAIL = 'mailto:sales@99puritywholesale.com';

export const revalidate = 3600;

function pick(locale?: string): 'en' | 'es' {
  return locale === 'es' ? 'es' : 'en';
}

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const loc = pick(params?.locale);
  const c = CONTENT[loc];
  const self = loc === 'es' ? ES_URL : PAGE_URL;
  return {
    metadataBase: new URL(BASE),
    title: c.meta.title,
    description: c.meta.description,
    keywords: c.meta.keywords,
    alternates: {
      canonical: self,
      languages: { 'en-US': PAGE_URL, 'es-ES': ES_URL, 'x-default': PAGE_URL },
      // /llms.txt markdown alternate is emitted site-wide by the root layout; not repeated here.
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: c.meta.title,
      description: c.meta.description,
      url: self,
      type: 'website',
      siteName: '99 Purity Wholesale',
      locale: loc === 'es' ? 'es_ES' : 'en_US',
    },
  };
}

const P = 'text-[15px] leading-[1.75] text-[#0B0F14]/70 md:text-[16px]';
const SUB = 'mt-10 mb-4 text-[1.15rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0F14]';

/**
 * "Schema, entities and machine-readable files": the most technical section on the
 * page, carried by the one dark panel every template service page has.
 */
const DARK_TITLE_INDEX = 4;
/** Below this many sub-topics a card grid reads as sparse, so prose is kept. */
const MIN_CARDS = 2;

/**
 * The service-page CTA pair, matching the template at src/app/[locale]/services/[slug]/page.tsx.
 *
 * Hero: dark WhatsApp button + outline "All Services" link back to the hub, exactly as the
 * template renders it. Closing band: teal WhatsApp button (the template's CtaBand variant)
 * plus the outline email button, so the owner-requested mailto CTA and its GA4 event stay.
 *
 * No wrapper div: PageHero and ClosingBand each supply the flex row themselves.
 */
function Ctas({
  c,
  wa,
  loc,
  linkLocale,
  where,
}: {
  c: PageCopy;
  wa: string;
  loc: string;
  linkLocale: string | undefined;
  where: 'hero' | 'band';
}) {
  if (where === 'hero') {
    return (
      <>
        <TrackedCta href={wa} eventName="whatsapp_click" linkType="whatsapp">
          {c.cta.whatsapp}
        </TrackedCta>
        <PillButton href="/services" locale={linkLocale} variant="outline">
          {loc === 'es' ? 'Todos los Servicios' : 'All Services'}
        </PillButton>
      </>
    );
  }
  return (
    <>
      <TrackedCta href={wa} variant="teal" eventName="whatsapp_click" linkType="whatsapp_band">
        {c.cta.whatsapp}
      </TrackedCta>
      <TrackedCta href={EMAIL} variant="outlineLight" eventName="email_click" linkType="mailto">
        {c.cta.email}
      </TrackedCta>
    </>
  );
}

/**
 * `seen` is the page-wide link ledger. renderInlineLinks drops any [label](/href)
 * whose destination or anchor wording was already linked earlier on the page, so a
 * single page never links the same target twice.
 */
function Blocks({
  blocks,
  seen,
  loc,
  dark = false,
  flush = false,
}: {
  blocks: Block[];
  seen: Set<string>;
  loc: string;
  /** White-on-dark variant, for the dark panel. */
  dark?: boolean;
  /** Inside a card the parent supplies spacing, so drop the top margins. */
  flush?: boolean;
}) {
  let sinceHeading = 0;
  const linkClass = dark ? 'text-[#4FC3D0] underline underline-offset-2' : undefined;
  return (
    <>
      {blocks.map((b, i) => {
        if (b.t === 'h3') {
          sinceHeading = 0;
          return (
            <h3 key={i} className={dark ? `${SUB} !text-white` : SUB}>
              {b.text}
            </h3>
          );
        }
        const spaced = sinceHeading > 0 && !flush;
        sinceHeading += 1;
        const base = flush ? '' : dark ? 'text-[15px] leading-relaxed text-white/65' : P;
        return (
          <p key={i} className={spaced ? `${base} mt-5` : base}>
            {renderInlineLinks(b.text, { seen, locale: loc, className: linkClass })}
          </p>
        );
      })}
    </>
  );
}

function buildGraph(c: PageCopy, loc: 'en' | 'es') {
  const self = loc === 'es' ? ES_URL : PAGE_URL;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${self}#webpage`,
        url: self,
        name: c.meta.title,
        description: c.meta.description,
        inLanguage: loc === 'es' ? 'es-ES' : 'en-US',
        isPartOf: { '@id': `${BASE}/#website` },
        about: { '@id': `${self}#service` },
        breadcrumb: { '@id': `${self}#breadcrumb` },
        mainEntity: { '@id': `${self}#faq` },
      },
      {
        '@type': 'Service',
        '@id': `${self}#service`,
        name: c.schema.serviceName,
        serviceType: c.schema.serviceName,
        description: c.schema.serviceDescription,
        url: self,
        provider: { '@id': `${BASE}/#organization` },
        areaServed: { '@type': 'Country', name: 'United States' },
        audience: { '@type': 'BusinessAudience', name: c.schema.audience },
        hasOfferCatalog: { '@id': `${self}#catalog` },
        mainEntityOfPage: { '@id': `${self}#webpage` },
      },
      {
        '@type': 'OfferCatalog',
        '@id': `${self}#catalog`,
        name: c.schema.catalogName,
        itemListElement: c.schema.catalogItems.map((name) => ({ '@type': 'Service', name })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${self}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: c.schema.home, item: loc === 'es' ? `${BASE}/es` : BASE },
          {
            '@type': 'ListItem',
            position: 2,
            name: c.breadcrumb.services,
            item: loc === 'es' ? `${BASE}/es/services` : `${BASE}/services`,
          },
          { '@type': 'ListItem', position: 3, name: c.breadcrumb.current, item: self },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${self}#faq`,
        isPartOf: { '@id': `${self}#webpage` },
        mainEntity: c.faq.items.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
}

/**
 * Splits a section into the paragraphs before its first subheading and the named
 * groups that follow, which is the shape the template renders as a card grid.
 * This reads the existing copy; it does not change a word of it.
 */
function group(blocks: Block[]) {
  const lead: Block[] = [];
  const groups: Array<{ title: string; body: Block[] }> = [];
  for (const b of blocks) {
    if (b.t === 'h3') groups.push({ title: b.text, body: [] });
    else if (groups.length) groups[groups.length - 1].body.push(b);
    else lead.push(b);
  }
  return { lead, groups };
}

export default function SeoGeoAeoPage({ params }: { params: { locale: string } }) {
  const loc = pick(params?.locale);
  const c = CONTENT[loc];

  // One ledger per render: every inline link on this page is registered here.
  const seen = new Set<string>();
  // localePrefix is 'as-needed': passing locale="en" emits /en/... and forces a
  // 308 redirect, while passing nothing leaves Spanish pages linking to English.
  // So the prop is set only for non-default locales.
  const linkLocale = loc === 'en' ? undefined : loc;

  const wa = `https://wa.me/18433307365?text=${encodeURIComponent(c.cta.waMessage)}`;
  const graph = buildGraph(c, loc);

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }} />

      <div className={`${WRAP} pt-4 md:pt-6`}>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-dm-mono text-[10px] uppercase tracking-[0.16em] text-[#0B0F14]/45"
        >
          <Link href="/services" locale={linkLocale as never} className="transition-colors hover:text-[#0B0F14]">
            {c.breadcrumb.services}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#0B0F14]/70">{c.breadcrumb.current}</span>
        </nav>
      </div>

      {/* Hero */}
      <PageHero
        eyebrow={c.hero.eyebrow}
        title={c.hero.h1}
        intro={
          <div className="space-y-5">
            {c.hero.intro.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        }
        actions={<Ctas c={c} wa={wa} loc={loc} linkLocale={linkLocale} where="hero" />}
        facts={heroFacts(loc)}
      />

      {c.sections.map((s, i) => {
        if (i === DARK_TITLE_INDEX) {
          return (
            <DarkPanel key={s.title} eyebrow={s.eyebrow} title={s.title}>
              <Blocks blocks={s.blocks} seen={seen} loc={loc} dark />
            </DarkPanel>
          );
        }

        const { lead, groups } = group(s.blocks);

        if (groups.length < MIN_CARDS) {
          return (
            <ProseSection key={s.title} eyebrow={s.eyebrow} title={s.title} className="pt-0 md:pt-0">
              <Blocks blocks={s.blocks} seen={seen} loc={loc} />
            </ProseSection>
          );
        }

        return (
          <Section key={s.title} eyebrow={s.eyebrow} title={s.title} className="pt-0 md:pt-0">
            {lead.length > 0 && (
              <SectionLead>
                <Blocks blocks={lead} seen={seen} loc={loc} />
              </SectionLead>
            )}
            <TopicGrid>
              {groups.map((g) => (
                <TopicCard key={g.title} title={g.title}>
                  <Blocks blocks={g.body} seen={seen} loc={loc} flush />
                </TopicCard>
              ))}
            </TopicGrid>
          </Section>
        );
      })}

      <FaqSection
        id="seo-geo-aeo-faq"
        eyebrow={c.faq.eyebrow}
        title={c.faq.title}
        items={c.faq.items}
        theme="light"
        includeSchema={false}
      />

      <RelatedServices locale={loc} current="seo-geo-aeo" seen={seen} />

      {/* Closing band. The lead-in is a styled paragraph, not a heading, so the heading structure is unchanged. */}
      <ClosingBand lead={c.closing.title} actions={<Ctas c={c} wa={wa} loc={loc} linkLocale={linkLocale} where="band" />}>
        {c.closing.blocks.map((b, i) => (
          <p key={i}>{renderInlineLinks(b.text, { seen, locale: loc, className: 'text-[#4FC3D0] underline underline-offset-2' })}</p>
        ))}
      </ClosingBand>

    </PageShell>
  );
}
