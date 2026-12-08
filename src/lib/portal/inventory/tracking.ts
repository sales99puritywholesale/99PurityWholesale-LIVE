/** The carrier's own tracking page, for the carriers we recognise. Anything else shows the number without a link. */
export function trackingUrl(carrier: string | null, number: string | null): string | null {
  if (!carrier || !number) return null;
  const n = encodeURIComponent(number);
  if (/\bups\b/i.test(carrier)) return `https://www.ups.com/track?tracknum=${n}`;
  if (/fed\s?ex/i.test(carrier)) return `https://www.fedex.com/fedextrack/?trknbr=${n}`;
  if (/usps|postal service/i.test(carrier)) return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`;
  if (/\bdhl\b/i.test(carrier)) return `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${n}`;
  return null;
}
