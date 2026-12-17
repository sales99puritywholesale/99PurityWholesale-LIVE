import React from 'react';
import { Link, routing } from '@/i18n/routing';

/**
 * Static files served from /public (llms.txt, robots.txt and the like) live outside
 * the [locale] segment, so they must never be locale-prefixed.
 */
const STATIC_FILE = /\.[a-z0-9]+$/i;

/**
 * Renders `[label](/href)` markdown links inside a plain copy string as real anchors,
 * leaving the surrounding text untouched. Used by the service page template so body
 * paragraphs can carry inline internal links instead of only linking from FAQ answers.
 *
 * `seen` is a Set shared across every call for one page render. A destination that is
 * already linked somewhere on the page renders as plain text the second time, so no
 * page ever links the same target, or the same anchor word, twice.
 */
export function renderInlineLinks(
  text: string,
  opts: { seen?: Set<string>; className?: string; locale?: string } = {}
): React.ReactNode {
  if (!text) return text;
  if (!/\[[^\]]+\]\([^)]+\)/.test(text)) return text;

  const { seen, className = 'text-[#0B6F7B] underline underline-offset-2', locale } = opts;

  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((segment, i) => {
    const match = segment.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!match) return <React.Fragment key={i}>{segment}</React.Fragment>;

    const [, label, href] = match;
    const external = /^https?:\/\//.test(href);
    const key = external ? href : href.split('#')[0];

    // Already linked on this page: keep the words, drop the duplicate link.
    if (seen?.has(key) || seen?.has(label.toLowerCase())) {
      return <React.Fragment key={i}>{label}</React.Fragment>;
    }
    seen?.add(key);
    seen?.add(label.toLowerCase());

    if (external) {
      return (
        <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={className}>
          {label}
        </a>
      );
    }
    // Static files sit outside the [locale] segment, so link to them directly.
    if (STATIC_FILE.test(key)) {
      return (
        <a key={i} href={href} className={className}>
          {label}
        </a>
      );
    }

    // localePrefix is 'as-needed', so the default locale's URLs carry no prefix.
    // Passing locale="en" explicitly would emit /en/... and force a 308 redirect
    // on every English link, so the prop is only set for non-default locales.
    const prefixLocale = locale && locale !== routing.defaultLocale ? locale : undefined;
    return (
      <Link key={i} href={href as never} locale={prefixLocale as never} className={className}>
        {label}
      </Link>
    );
  });
}

export default renderInlineLinks;
