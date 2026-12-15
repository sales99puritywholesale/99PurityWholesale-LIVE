/** How customers pay. Pure module: used by pages and e-mails. */
export const ZELLE_NUMBER = '+1 (727) 251-3874';

/** Printed as "From" on payment e-mails. Put the street address in `lines`, one line per entry. */
export const SENDER = { name: '99 Purity Wholesale', lines: [] as readonly string[], email: 'sales@99puritywholesale.com' };

export const senderBlock = (): string => [SENDER.name, ...SENDER.lines, SENDER.email].join('\n');

/** The saved ship-to of an order as one address block. */
export const addressBlock = (shipTo: Readonly<Record<string, string | undefined>>): string =>
  [shipTo.name, shipTo.line1, shipTo.line2, [shipTo.city, shipTo.region, shipTo.postal].filter(Boolean).join(', '), shipTo.country, shipTo.phone].filter(Boolean).join('\n');
