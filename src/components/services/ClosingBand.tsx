import type { ReactNode } from 'react';
import { Eyebrow, h2 } from '@/components/home/page-kit';

/**
 * The dark closing band every template service page ends with, for the service
 * pages that have their own dedicated route and so do not get it from the template.
 *
 * Visually this is page-kit's CtaBand. It is reimplemented here for two reasons:
 *
 * 1. CtaBand renders its title as an h2. These pages have owner-approved heading
 *    counts, and their source files state explicitly that the closing lead-in is a
 *    bold lead-in rather than a heading. The title here is a styled paragraph, so
 *    the structure the owner signed off on is unchanged.
 *
 * 2. CtaBand takes plain href strings. These pages route their CTAs through
 *    TrackedCta so the clicks land in GA4, so the buttons are passed in as nodes.
 */
export default function ClosingBand({
  eyebrow,
  lead,
  children,
  actions,
}: {
  eyebrow?: string;
  /** Bold lead-in. Styled like an h2, deliberately not marked up as one. */
  lead: string;
  /** The closing paragraphs. */
  children: ReactNode;
  /** CTA buttons, normally a pair of TrackedCta. */
  actions?: ReactNode;
}) {
  return (
    <section className="px-3 pb-3 pt-6 md:px-4 md:pb-4">
      <div className="relative mx-auto max-w-[1760px] overflow-hidden rounded-[1.75rem] bg-[#0B0D10] px-6 py-20 text-center text-white md:py-28">
        {eyebrow && (
          <Eyebrow light className="mb-6 justify-center">
            {eyebrow}
          </Eyebrow>
        )}
        <p className={`${h2} mx-auto mb-6 max-w-4xl !text-white`}>{lead}</p>
        <div className="mx-auto mb-9 max-w-2xl space-y-4 text-[14px] leading-relaxed text-white/55">
          {children}
        </div>
        {actions && <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>}
      </div>
    </section>
  );
}
