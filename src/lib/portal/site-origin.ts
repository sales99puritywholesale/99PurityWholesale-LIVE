import 'server-only';
import { headers } from 'next/headers';

/** The address of THIS deployment, taken from the request's forwarded host (validated). Used for e-mail links. Empty when it cannot be determined. */
export function siteOrigin(): string {
  const h = headers();
  const host = h.get('x-forwarded-host') ?? h.get('host');
  if (host && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(host)) {
    const proto = h.get('x-forwarded-proto') === 'http' || /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? 'http' : 'https';
    return `${proto}://${host}`;
  }
  return '';
}
