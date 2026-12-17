'use client';

import type { ReactNode } from 'react';

/**
 * Styling-neutral GA4 click reporter.
 *
 * Unlike TrackedCta, which renders a PillButton, this imposes no markup of its own:
 * it wraps whatever it is given in a display:contents span and reports the click
 * before the browser follows the link. That makes it safe to drop around CTAs that
 * already carry bespoke styling, such as the ones in the locations template, without
 * changing a single class.
 *
 * The anchor itself is untouched, so the link still works with JavaScript disabled,
 * and if GA4 has not loaded the reporter simply no-ops.
 */
export default function TrackedLink({
  href,
  eventName,
  linkType,
  children,
}: {
  /** Reported as link_url. The real href stays on the child anchor. */
  href: string;
  /** GA4 event name, e.g. 'whatsapp_click' or 'email_click'. */
  eventName: string;
  /** Reported as link_type so CTAs are distinguishable in GA4. */
  linkType: string;
  children: ReactNode;
}) {
  const report = () => {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, {
      link_url: href,
      link_type: linkType,
      outbound: true,
      page_path: typeof location !== 'undefined' ? location.pathname : undefined,
    });
  };

  return (
    <span onClick={report} onAuxClick={report} className="contents">
      {children}
    </span>
  );
}
