import React from 'react';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { PageShell, PageHero, Section, PillButton, WRAP, SECTION, card } from '@/components/home/page-kit';
import ProseSection from '@/components/services/ProseSection';
import { SectionLead, TopicGrid, TopicCard, StepCard, DarkPanel, heroFacts } from '@/components/services/SectionKit';
import TrackedCta from '@/components/analytics/TrackedCta';
import RelatedServices from '@/components/services/RelatedServices';
import ClosingBand from '@/components/services/ClosingBand';
import FaqSection from '@/components/shared/FaqSection';
import { renderInlineLinks } from '@/lib/renderInlineLinks';
import { CONTENT, type Block, type PageCopy } from './content';

const BASE = process.env.NEXT_PUBLIC_BASE_URL || 'https://99puritywholesale.com';
const PATH = '/services/peptide-advertising';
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
/** The template's 1.15rem h3, reused so sub-headings match across the two page sets. */
const SUB = 'text-[1.15rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0F14]';
const LI = 'flex items-start gap-3 text-[14px] leading-relaxed text-[#0B0F14]/70';

function Bullets({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className={dark ? `${LI} !text-white/65` : LI}>
          <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-[#4FC3D0]' : 'text-[#0B6F7B]'}`} />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function Numbered({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ol className="space-y-3">
      {items.map((it, i) => (
        <li key={it} className={dark ? `${LI} !text-white/65` : LI}>
          <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-dm-mono text-[10px] ${dark ? 'bg-white/10 text-[#4FC3D0]' : 'bg-[#0B6F7B]/10 text-[#0B6F7B]'}`}>
            {i + 1}
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ol>
  );
}

function DataTable({ header, rows }: { header: string[]; rows: string[][] }) {
  const firstCol = 'md:col-span-3';
  const rest = header.length === 2 ? 'md:col-span-9' : header.length === 3 ? 'md:col-span-4' : 'md:col-span-3';
  return (
    <div className={`${card} overflow-hidden`}>
      <div className="hidden gap-4 border-b border-[#E6EAF1] bg-[#F3F5FA] px-6 py-3 md:grid md:grid-cols-12">
        {header.map((h, i) => (
          <div key={i} className={`${i === 0 ? firstCol : rest} font-dm-mono text-[10px] uppercase tracking-[0.16em] text-[#0B0F14]/50`}>
            {h}
          </div>
        ))}
      </div>
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-1 gap-y-2 border-b border-[#E6EAF1] px-5 py-5 last:border-b-0 md:grid-cols-12 md:gap-4 md:px-6">
          {row.map((cell, j) => (
            <div key={j} className={`${j === 0 ? `${firstCol} font-medium text-[#0B0F14]` : `${rest} text-[#0B0F14]/65`} text-[13.5px] leading-relaxed`}>
              {cell}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Renders one content block. `seen` is the page-wide link ledger: renderInlineLinks
 * drops any [label](/href) whose destination or anchor wording has already been
 * linked earlier on the page, so a single page never links the same target twice.
 */
function RenderBlock({ block, seen, loc, dark = false }: { block: Block; seen: Set<string>; loc: string; dark?: boolean }) {
  const linkClass = dark ? 'text-[#4FC3D0] underline underline-offset-2' : undefined;
  const para = dark ? 'text-[15px] leading-relaxed text-white/65' : P;
  switch (block.t) {
    case 'p':
      return <p className={para}>{renderInlineLinks(block.text, { seen, locale: loc, className: linkClass })}</p>;
    case 'lead':
      return (
        <div className="flex items-start gap-3">
          <CheckCircle2 className={`mt-1 h-4 w-4 shrink-0 ${dark ? 'text-[#4FC3D0]' : 'text-[#0B6F7B]'}`} />
          <p className={para}>
            <strong className={dark ? 'font-medium text-white' : 'font-medium text-[#0B0F14]'}>{renderInlineLinks(block.label, { seen, locale: loc, className: linkClass })}</strong>{' '}
            {renderInlineLinks(block.text, { seen, locale: loc, className: linkClass })}
          </p>
        </div>
      );
    case 'h3':
      return <h3 className={`${SUB} ${dark ? '!text-white' : ''}`}>{block.text}</h3>;
    case 'ul':
      return <Bullets items={block.items} dark={dark} />;
    case 'ol':
      return <Numbered items={block.items} dark={dark} />;
    case 'table':
      return <DataTable header={block.header} rows={block.rows} />;
    case 'cards':
      return (
        <div className="grid gap-5 md:grid-cols-2">
          {block.cards.map((cd) => (
            <div key={cd.title} className={`${card} p-6 md:p-7`}>
              <h3 className="mb-4 text-[1.05rem] font-medium leading-snug tracking-[-0.02em] text-[#0B0F14]">{cd.title}</h3>
              <Bullets items={cd.items} />
            </div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

function Blocks({ blocks, seen, loc, dark = false }: { blocks: Block[]; seen: Set<string>; loc: string; dark?: boolean }) {
  return (
    <div className="space-y-5">
      {blocks.map((b, i) => (
        <RenderBlock key={i} block={b} seen={seen} loc={loc} dark={dark} />
      ))}
    </div>
  );
}

/**
 * Tables and card grids need the full content width; prose reads better in the
 * template's twelve column split. This picks per section, the same way the
 * template alternates between its Introduction grid and its full width blocks.
 */
function isWide(blocks: Block[]) {
  return blocks.some((b) => b.t === 'table' || b.t === 'cards');
}

/**
 * Section roles, by index in the approved content. Each one maps a section that is
 * already shaped like a template block onto that block:
 *
 *   5  "When an advertising account gets restricted" -> the one dark panel
 *   8  "How the work runs", six labelled steps       -> numbered process cards
 *   9  "Choosing a peptide marketing agency"         -> card grid
 *   2  three named channels                          -> card grid
 *
 * Nothing is reworded; the labels and bodies already in the copy become the card
 * titles and card bodies.
 */
const DARK_INDEX = 5;
const STEP_INDEX = 8;

/** Pulls a section's labelled rows out so they can become cards. */
function leads(blocks: Block[]) {
  return blocks.filter((b): b is Extract<Block, { t: 'lead' }> => b.t === 'lead');
}

/** The blocks that are not labelled rows, which stay as the section's lead-in. */
function nonLeads(blocks: Block[]) {
  return blocks.filter((b) => b.t !== 'lead');
}

/** Groups h3 subheadings with the paragraphs that follow them. */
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

function buildSchema(c: PageCopy, loc: 'en' | 'es') {
  const self = loc === 'es' ? ES_URL : PAGE_URL;
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${self}#service`,
    name: loc === 'es' ? 'Publicidad y Marketing de Péptidos' : 'Peptide Advertising and Marketing',
    description:
      loc === 'es'
        ? 'Publicidad en Meta, Google y TikTok consciente de las políticas para marcas de péptidos de uso exclusivo en investigación en Estados Unidos. Gestión de campañas, creatividades construidas para la revisión de las plataformas y alineación de la página de destino. Los clientes conservan la propiedad de sus propias cuentas publicitarias, píxel y datos. La aprobación y la aplicación de normas siguen siendo decisiones de las plataformas.'
        : 'Policy-aware Meta, Google and TikTok advertising for research-use-only peptide brands in the United States. Campaign management, creative built for platform review, and landing-page alignment. Clients retain ownership of their own advertising accounts, pixel and data. Approval and enforcement remain platform decisions.',
    serviceType: loc === 'es' ? 'Servicios de publicidad y marketing' : 'Advertising and marketing services',
    provider: { '@type': 'Organization', name: '99 Purity Wholesale', url: BASE },
    areaServed: { '@type': 'Country', name: 'United States' },
    audience: {
      '@type': 'BusinessAudience',
      name:
        loc === 'es'
          ? 'Marcas de péptidos de uso exclusivo en investigación y negocios mayoristas de péptidos en Estados Unidos'
          : 'Research use only peptide brands and wholesale peptide businesses in the United States',
    },
    url: self,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: loc === 'es' ? 'Inicio' : 'Home', item: loc === 'es' ? `${BASE}/es` : BASE },
      { '@type': 'ListItem', position: 2, name: c.breadcrumb.services, item: loc === 'es' ? `${BASE}/es/services` : `${BASE}/services` },
      { '@type': 'ListItem', position: 3, name: c.breadcrumb.current, item: self },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${self}#webpage`,
    url: self,
    name: c.meta.title,
    description: c.meta.description,
    inLanguage: loc === 'es' ? 'es-ES' : 'en-US',
    isPartOf: { '@id': `${BASE}/#website` },
    about: { '@id': `${self}#service` },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return [serviceSchema, breadcrumbSchema, webPageSchema, faqSchema];
}

export default function PeptideAdvertisingPage({ params }: { params: { locale: string } }) {
  const loc = pick(params?.locale);
  const c = CONTENT[loc];

  // One ledger per render. Every inline link on this page is registered here, so
  // the same destination (or the same anchor wording) is never linked twice.
  const seen = new Set<string>();
  // localePrefix is 'as-needed': passing locale="en" emits /en/... and forces a
  // 308 redirect, while passing nothing leaves Spanish pages linking to English.
  // So the prop is set only for non-default locales.
  const linkLocale = loc === 'en' ? undefined : loc;

  const wa = `https://wa.me/18433307365?text=${encodeURIComponent(c.cta.waMessage)}`;
  const schemas = buildSchema(c, loc);

  return (
    <PageShell>
      {schemas.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      {/* Breadcrumb nav */}
      <div className={`${WRAP} pt-4 md:pt-6`}>
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-dm-mono text-[10px] uppercase tracking-[0.16em] text-[#0B0F14]/45">
          <Link href="/services" locale={linkLocale as never} className="transition-colors hover:text-[#0B0F14]">{c.breadcrumb.services}</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#0B0F14]/70">{c.breadcrumb.current}</span>
        </nav>
      </div>

      {/* Hero */}
      <PageHero
        eyebrow={c.hero.eyebrow}
        title={c.hero.h1}
        intro={c.hero.intro}
        actions={
          <>
            {/* Template hero pair: dark WhatsApp + outline link back to the services hub. */}
            <TrackedCta href={wa} eventName="whatsapp_click" linkType="whatsapp">{c.cta.whatsapp}</TrackedCta>
            <PillButton href="/services" locale={linkLocale} variant="outline">
              {loc === 'es' ? 'Todos los Servicios' : 'All Services'}
            </PillButton>
          </>
        }
        facts={heroFacts(loc)}
      />

      <section className={SECTION}>
        <div className={WRAP}>
          <div className="max-w-3xl">
            <Blocks blocks={c.hero.blocks} seen={seen} loc={loc} />
          </div>
        </div>
      </section>

      {c.sections.map((s, i) => {
        const pad = i === 0 ? 'pt-0 md:pt-0' : undefined;

        if (i === DARK_INDEX) {
          return (
            <DarkPanel key={s.title} eyebrow={s.eyebrow} title={s.title}>
              <Blocks blocks={s.blocks} seen={seen} loc={loc} dark />
            </DarkPanel>
          );
        }

        // Sections whose body is a list of labelled rows become cards.
        const rows = leads(s.blocks);
        if (rows.length >= 2 && !isWide(s.blocks)) {
          const steps = i === STEP_INDEX;
          return (
            <Section key={s.title} eyebrow={s.eyebrow} title={s.title} className={pad}>
              {nonLeads(s.blocks).length > 0 && (
                <SectionLead>
                  <Blocks blocks={nonLeads(s.blocks)} seen={seen} loc={loc} />
                </SectionLead>
              )}
              <TopicGrid>
                {rows.map((r, ri) =>
                  steps ? (
                    <StepCard key={r.label} number={String(ri + 1).padStart(2, '0')} title={r.label} as="p">
                      <p>{renderInlineLinks(r.text, { seen, locale: loc })}</p>
                    </StepCard>
                  ) : (
                    <TopicCard key={r.label} title={r.label} as="p">
                      <p>{renderInlineLinks(r.text, { seen, locale: loc })}</p>
                    </TopicCard>
                  )
                )}
              </TopicGrid>
            </Section>
          );
        }

        // Sections built from named subheadings become cards too.
        const { lead, groups } = group(s.blocks);
        if (groups.length >= 2 && !isWide(s.blocks)) {
          return (
            <Section key={s.title} eyebrow={s.eyebrow} title={s.title} className={pad}>
              {lead.length > 0 && (
                <SectionLead>
                  <Blocks blocks={lead} seen={seen} loc={loc} />
                </SectionLead>
              )}
              <TopicGrid>
                {groups.map((g) => (
                  <TopicCard key={g.title} title={g.title}>
                    <Blocks blocks={g.body} seen={seen} loc={loc} />
                  </TopicCard>
                ))}
              </TopicGrid>
            </Section>
          );
        }

        const Wrapper = isWide(s.blocks) ? Section : ProseSection;
        return (
          <Wrapper key={s.title} eyebrow={s.eyebrow} title={s.title} className={pad}>
            <Blocks blocks={s.blocks} seen={seen} loc={loc} />
          </Wrapper>
        );
      })}

      <FaqSection
        id="peptide-advertising-faq"
        eyebrow={c.faq.eyebrow}
        title={c.faq.title}
        subtitle={c.faq.subtitle}
        items={c.faq.items}
        includeSchema={false}
      />

      <ProseSection eyebrow={c.closing.eyebrow} title={c.closing.title}>
        <Blocks blocks={c.closing.blocks} seen={seen} loc={loc} />
      </ProseSection>

      <RelatedServices locale={loc} current="peptide-advertising" seen={seen} />

      {/* Closing band. The lead-in is a styled paragraph, not a heading. */}
      <ClosingBand
        lead={c.closing.ctaHeading}
        actions={
          <>
            {/* Template closing band uses the teal primary; the email CTA stays beside it. */}
            <TrackedCta href={wa} variant="teal" eventName="whatsapp_click" linkType="whatsapp_band">{c.cta.whatsapp}</TrackedCta>
            <TrackedCta href={EMAIL} variant="outlineLight" eventName="email_click" linkType="mailto">{c.cta.email}</TrackedCta>
          </>
        }
      >
        <p>{c.closing.ctaBody}</p>
        <p className="text-white/40">{c.closing.disclaimer}</p>
      </ClosingBand>

    </PageShell>
  );
}
