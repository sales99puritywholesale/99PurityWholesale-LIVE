'use client';

import type { ReactNode } from 'react';
import { PillButton } from '@/components/home/page-kit';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * PillButton wrapper that reports a GA4 outbound click before the browser follows the link.
 * Styling and markup are PillButton's; this only adds the event. The handler sits on a
 * wrapping span so the anchor itself is untouched and the link still works without JS.
 */
export default function TrackedCta({
  href,
  children,
  variant = 'dark',
  eventName,
  linkType,
  className = '',
}: {
  href: string;
  children: ReactNode;
  variant?: 'dark' | 'teal' | 'light' | 'outline' | 'outlineLight';
  /** GA4 event name, e.g. 'whatsapp_click' or 'email_click'. */
  eventName: string;
  /** Reported as the link_type parameter so the two CTAs are distinguishable in GA4. */
  linkType: string;
  className?: string;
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
      <PillButton href={href} variant={variant} external className={className}>
        {children}
      </PillButton>
    </span>
  );
}
