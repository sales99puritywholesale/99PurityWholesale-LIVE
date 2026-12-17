import type { ReactNode } from 'react';
import { Section, CardGrid, Eyebrow, WRAP, card, h2 } from '@/components/home/page-kit';

/**
 * Card chrome for the service pages that have their own route rather than going
 * through the [slug] template.
 *
 * Every class string here is lifted from the template's own blocks so the two sets
 * of pages render the same furniture:
 *
 *   TopicCard   <- the template's Checklist group card
 *   StepCard    <- the template's How It Works numbered step
 *   DarkPanel   <- the template's Technical Deep Dive panel
 *   SectionLead <- the template's Checklist / dataTable intro paragraph
 *
 * Card titles default to h3, exactly as the template's do, so moving an existing
 * h3 subheading into a card changes presentation without touching the outline.
 * Pass as="p" where the source copy was a bold label inside a paragraph rather
 * than a subheading: that keeps the approved heading count unchanged instead of
 * promoting emphasis into a heading.
 */

/** Intro paragraphs that sit above a grid, as on the template's Checklist block. */
export function SectionLead({ children }: { children: ReactNode }) {
  return <div className="mb-10 max-w-3xl space-y-5">{children}</div>;
}

export function TopicGrid({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 }) {
  return <CardGrid cols={cols}>{children}</CardGrid>;
}

/** One named sub-topic. Mirrors the template's Checklist group card. */
export function TopicCard({
  title,
  children,
  as: Tag = 'h3',
}: {
  title: string;
  children: ReactNode;
  as?: 'h3' | 'p';
}) {
  return (
    <div data-reveal className={`${card} p-7 md:p-8`}>
      <Tag className="mb-5 text-[1.05rem] font-medium leading-snug tracking-[-0.02em]">{title}</Tag>
      <div className="space-y-4 text-[13.5px] leading-relaxed text-[#0B0F14]/65">{children}</div>
    </div>
  );
}

/** One numbered step. Mirrors the template's How It Works card. */
export function StepCard({
  number,
  title,
  children,
  as: Tag = 'h3',
}: {
  number: string;
  title: string;
  children?: ReactNode;
  as?: 'h3' | 'p';
}) {
  return (
    <div data-reveal className={`${card} flex gap-5 p-6 md:gap-7 md:p-8`}>
      <div className="shrink-0 pt-1 font-dm-mono text-[1.6rem] font-light leading-none tracking-[-0.04em] text-[#0B6F7B]">
        {number}
      </div>
      <div>
        <Tag className="mb-2 text-[1.15rem] font-medium leading-snug tracking-[-0.02em]">{title}</Tag>
        <div className="space-y-3 text-[13.5px] leading-relaxed text-[#0B0F14]/60">{children}</div>
      </div>
    </div>
  );
}

/**
 * The single dark panel each template service page carries. `aside` fills the
 * right column the way the template's statsTable does; without one the body runs
 * across both columns rather than leaving half the panel empty.
 */
export function DarkPanel({
  eyebrow,
  title,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="px-3 py-6 md:px-4">
      <div className="mx-auto max-w-[1760px] rounded-[1.75rem] bg-[#0B0D10] px-6 py-16 text-white md:px-12 md:py-24">
        <div className="mx-auto max-w-[1360px]">
          <div className="mb-12 max-w-3xl">
            <Eyebrow light className="mb-5">{eyebrow}</Eyebrow>
            <h2 className={`${h2} !text-white`}>{title}</h2>
          </div>
          {aside ? (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
              <div className="space-y-5 text-[15px] leading-relaxed text-white/65">{children}</div>
              <div className="self-start">{aside}</div>
            </div>
          ) : (
            <div className="columns-1 gap-16 space-y-5 text-[15px] leading-relaxed text-white/65 lg:columns-2">
              {children}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** A labelled list panel for the dark section's right column. */
export function DarkAside({ label, rows }: { label: string; rows: Array<{ label: string; value: string }> }) {
  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-white/10 bg-white/[0.03]">
      <div className="border-b border-white/10 px-6 py-3">
        <span className="font-dm-mono text-[10px] uppercase tracking-[0.16em] text-white/45">{label}</span>
      </div>
      {rows.map((r) => (
        <div key={r.label} className="flex justify-between gap-4 border-b border-white/5 px-6 py-4 last:border-0">
          <span className="text-[13.5px] text-white/50">{r.label}</span>
          <span className="text-right font-dm-mono text-[12px] text-white">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

export { Section, WRAP, card };

/**
 * The four hero tiles the [slug] service template renders, lifted verbatim so the
 * service pages with their own route show the same strip.
 *
 * Kept here rather than copied into each page so the two sets cannot drift: if the
 * template's tiles change, this is the one place to update.
 */
export function heroFacts(loc: string) {
  const isEs = loc === 'es';
  return [
    { value: '\u226599%', label: isEs ? 'Est\u00e1ndar de Pureza' : 'Purity Standard' },
    { value: 'COA', label: isEs ? 'En Cada Pedido' : 'On Every Order' },
    { value: 'U.S.', label: isEs ? 'Fabricado en EE. UU.' : 'Manufactured' },
    { value: 'B2B', label: isEs ? 'Programa Exclusivo' : 'Exclusive Program' },
  ];
}
