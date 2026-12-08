/** Initials and a stable colour for an avatar tile, derived from a name. */
const TONES = ['bg-sky-100 text-sky-700', 'bg-emerald-100 text-emerald-700', 'bg-orange-100 text-orange-600', 'bg-violet-100 text-violet-700', 'bg-rose-100 text-rose-600', 'bg-teal-100 text-teal-700'];
export const initials = (name: string): string => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';
export const tone = (name: string): string => TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length]!;
