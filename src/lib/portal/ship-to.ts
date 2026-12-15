/** An address in reading order. The database returns the keys in its own order, so every screen takes them from here. */
const KEYS = ['name', 'line1', 'line2', 'city', 'region', 'postal', 'country', 'phone'] as const;

export const shipEntries = (shipTo: Readonly<Record<string, string | undefined>>): (readonly [string, string])[] =>
  KEYS.flatMap((k) => (shipTo[k] ? [[k, shipTo[k]!] as const] : []));
