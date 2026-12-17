import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { PageShell, PageHero, Section, PillButton, WRAP } from '@/components/home/page-kit';
import ProseSection from '@/components/services/ProseSection';
import { SectionLead, TopicGrid, TopicCard, StepCard, DarkPanel, heroFacts } from '@/components/services/SectionKit';
import RelatedServices from '@/components/services/RelatedServices';
import ClosingBand from '@/components/services/ClosingBand';
import FaqSection from '@/components/shared/FaqSection';
import TrackedCta from '@/components/analytics/TrackedCta';
import { renderInlineLinks } from '@/lib/renderInlineLinks';
import { CONTENT, pickLocale, type Block, type PageCopy } from './content';

const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://99puritywholesale.com';
const PATH = '/services/label-design';
const EN_URL = `${BASE}${PATH}`;
const ES_URL = `${BASE}/es${PATH}`;

const EMAIL = 'mailto:sales@99puritywholesale.com';

export const revalidate = 3600;

function selfUrl(loc: 'en' | 'es') {
  return loc === 'es' ? ES_URL : EN_URL;
}

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const loc = pickLocale(params?.locale);
  const c = CONTENT[loc];
  const self = selfUrl(loc);
  return {
    metadataBase: new URL(BASE),
    title: c.meta.title,
    description: c.meta.description,
    alternates: {
      canonical: self,
      languages: { 'en-US': EN_URL, 'es-ES': ES_URL, 'x-default': EN_URL },
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: c.meta.ogTitle,
      description: c.meta.description,
      url: self,
      type: 'website',
      siteName: '99 Purity Wholesale',
      locale: loc === 'es' ? 'es_ES' : 'en_US',
      // opengraph-image.tsx in this segment renders the card per locale, but Next
      // derives its URL from the route segments, so for the default locale it emits
      // /en/services/... which 308-redirects under localePrefix 'as-needed'. Naming
      // the image explicitly keeps the generated card and points scrapers straight
      // at the canonical path instead of through a redirect.
      images: [{ url: `${self}/opengraph-image/card`, width: 1200, height: 630, alt: c.meta.ogImageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: c.meta.ogTitle,
      description: c.meta.description,
      images: [`${self}/opengraph-image/card`],
    },
  };
}

const P = 'text-[15px] leading-[1.75] text-[#0B0F14]/70 md:text-[16px]';
const SUB = 'mt-10 mb-4 text-[1.15rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0F14]';

/** "Design is not printing": the scope boundary, carried by the one dark panel. */
const DARK_SECTION = 's9';
/** "How the work runs": rendered as the template's numbered process cards. */
const STEP_SECTION = 's7';
/** The template labels its dark panel this way; reused so the two pages match. */
const DARK_EYEBROW = { en: 'Technical Detail', es: 'Detalle Técnico' } as const;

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
 * Original explanatory diagram, localized. Generic invented example, never client artwork.
 *
 * Deliberately a plain <img> rather than next/image: the optimizer refuses SVG
 * unless images.dangerouslyAllowSVG is set in next.config.mjs, and turning that
 * on site-wide is outside this page's scope. These files are hand-authored and
 * already small, so there is nothing for the optimizer to do.
 */
function Diagram({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="mt-10 overflow-hidden rounded-[1.25rem] border border-[#E6EAF1] bg-white p-5 md:p-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={960} height={520} loading="lazy" className="h-auto w-full" />
    </figure>
  );
}

/**
 * `seen` is the page-wide link ledger. renderInlineLinks drops any [label](/href)
 * whose destination or anchor wording was already linked earlier on the page, so a
 * single page never links the same target twice, and prefixes internal hrefs with
 * the active locale.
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

/** Diagrams sit under the section they explain, per the placement map in the source file. */
function SectionDiagrams({ id, c }: { id: string; c: PageCopy }) {
  if (id === 's3') return <Diagram {...c.diagrams.s3} />;
  if (id === 's4')
    return (
      <>
        <Diagram {...c.diagrams.s4a} />
        <Diagram {...c.diagrams.s4b} />
      </>
    );
  if (id === 's5') return <Diagram {...c.diagrams.s5} />;
  return null;
}

/**
 * Splits a section into the paragraphs that precede its first subheading and the
 * named groups that follow. Every section here is either flat prose or a lead-in
 * followed by named sub-topics, which is the shape the template renders as a card
 * grid, so the grouping is a read of the existing copy and not a change to it.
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

function buildGraph(c: PageCopy, loc: 'en' | 'es') {
  const self = selfUrl(loc);
  const home = loc === 'es' ? `${BASE}/es` : `${BASE}/`;
  const services = loc === 'es' ? `${BASE}/es/services` : `${BASE}/services`;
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
        breadcrumb: { '@id': `${self}#breadcrumb` },
        about: { '@id': `${self}#service` },
        mainEntity: { '@id': `${self}#faq` },
      },
      {
        // hasOfferCatalog and every Offer node are deliberately omitted. Pricing is
        // per project and no figure exists, so an Offer would imply one.
        '@type': 'Service',
        '@id': `${self}#service`,
        name: c.schema.serviceName,
        serviceType: c.schema.serviceType,
        description: c.schema.serviceDescription,
        url: self,
        provider: { '@id': `${BASE}/#organization` },
        areaServed: { '@type': 'Country', name: 'United States' },
        mainEntityOfPage: { '@id': `${self}#webpage` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${self}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: c.breadcrumb.home, item: home },
          { '@type': 'ListItem', position: 2, name: c.breadcrumb.services, item: services },
          { '@type': 'ListItem', position: 3, name: c.breadcrumb.current },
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

export default function LabelDesignPage({ params }: { params: { locale: string } }) {
  const loc = pickLocale(params?.locale);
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
        const eyebrow = String(i + 1).padStart(2, '0');
        const { lead, groups } = group(s.blocks);

        const inlineCta = s.cta && (
          <div className="pt-8">
            <TrackedCta href={wa} variant="outline" eventName="whatsapp_click" linkType="whatsapp_inline">
              {s.cta}
            </TrackedCta>
          </div>
        );

        // The scope boundary gets the single dark panel every template service
        // page carries, which is also where that statement belongs on this page.
        if (s.id === DARK_SECTION) {
          return (
            <DarkPanel key={s.id} eyebrow={DARK_EYEBROW[loc]} title={s.title}>
              <Blocks blocks={s.blocks} seen={seen} loc={loc} dark />
            </DarkPanel>
          );
        }

        // Flat prose keeps the template's Introduction layout.
        if (groups.length === 0) {
          return (
            <ProseSection key={s.id} eyebrow={eyebrow} title={s.title} className="pt-0 md:pt-0">
              <Blocks blocks={s.blocks} seen={seen} loc={loc} />
              <SectionDiagrams id={s.id} c={c} />
              {inlineCta}
            </ProseSection>
          );
        }

        // Named sub-topics become a card grid, as on the template.
        const steps = s.id === STEP_SECTION;
        return (
          <Section key={s.id} eyebrow={eyebrow} title={s.title} className="pt-0 md:pt-0">
            {lead.length > 0 && (
              <SectionLead>
                <Blocks blocks={lead} seen={seen} loc={loc} />
              </SectionLead>
            )}
            <TopicGrid>
              {groups.map((g, gi) =>
                steps ? (
                  <StepCard key={g.title} number={String(gi + 1).padStart(2, '0')} title={g.title}>
                    <Blocks blocks={g.body} seen={seen} loc={loc} flush />
                  </StepCard>
                ) : (
                  <TopicCard key={g.title} title={g.title}>
                    <Blocks blocks={g.body} seen={seen} loc={loc} flush />
                  </TopicCard>
                )
              )}
            </TopicGrid>
            <SectionDiagrams id={s.id} c={c} />
            {inlineCta}
          </Section>
        );
      })}

      <FaqSection
        id="label-design-faq"
        eyebrow={c.faq.eyebrow}
        title={c.faq.title}
        items={c.faq.items}
        theme="light"
        includeSchema={false}
      />

      <RelatedServices locale={loc} current="label-design" seen={seen} />

      {/* Closing band. The lead-in is a styled paragraph, not a heading, so the page keeps 14 H2. */}
      <ClosingBand lead={c.closing.lead} actions={<Ctas c={c} wa={wa} loc={loc} linkLocale={linkLocale} where="band" />}>
        {c.closing.blocks.map((b, i) => (
          <p key={i}>{renderInlineLinks(b.text, { seen, locale: loc, className: 'text-[#4FC3D0] underline underline-offset-2' })}</p>
        ))}
      </ClosingBand>

    </PageShell>
  );
}
