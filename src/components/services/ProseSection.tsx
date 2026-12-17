import type { ReactNode } from 'react';
import { Eyebrow, SplitHeading, RevealGroup, WRAP, SECTION, h2 } from '@/components/home/page-kit';

/**
 * A prose section laid out the way the template service pages lay out their
 * Introduction: a twelve column grid with the eyebrow and heading in columns one
 * to five and the body in columns six to twelve.
 *
 * The dedicated service pages previously put their body in a card capped at
 * max-w-4xl underneath a full width heading row, which left the right half of
 * every section empty and did not match the rest of the site. This component is a
 * direct lift of the template's grid so the two read as one design.
 *
 * The heading still renders as an h2, exactly as the Section component's title
 * does, so swapping Section for this changes layout without changing the
 * document outline or any page's approved heading count.
 *
 * Spacing between body children is left to the caller, because these pages mix
 * paragraphs, subheadings and figures that each carry their own margins.
 */
export default function ProseSection({
  eyebrow,
  title,
  children,
  className = '',
}: {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${SECTION} ${className}`}>
      <div className={WRAP}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            {eyebrow && <Eyebrow className="mb-5">{eyebrow}</Eyebrow>}
            <SplitHeading text={title} className={h2} />
          </div>
          <RevealGroup className="lg:col-span-7">{children}</RevealGroup>
        </div>
      </div>
    </section>
  );
}
