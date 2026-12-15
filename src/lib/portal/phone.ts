/** Mobile numbers. US and Canada are stored as "+1 (727) 251-3874", every other country as "+44 7911123456". */

/** [ISO code, country, dialling code]. The US is the default; the rest are in name order. */
export const PHONE_COUNTRIES = [
  ['US', 'United States', '1'], ['AR', 'Argentina', '54'], ['AU', 'Australia', '61'], ['BD', 'Bangladesh', '880'], ['BR', 'Brazil', '55'], ['CA', 'Canada', '1'], ['CL', 'Chile', '56'],
  ['CN', 'China', '86'], ['CO', 'Colombia', '57'], ['DO', 'Dominican Republic', '1'], ['EG', 'Egypt', '20'], ['FR', 'France', '33'], ['DE', 'Germany', '49'], ['IN', 'India', '91'],
  ['ID', 'Indonesia', '62'], ['IE', 'Ireland', '353'], ['IL', 'Israel', '972'], ['IT', 'Italy', '39'], ['JP', 'Japan', '81'], ['MY', 'Malaysia', '60'], ['MX', 'Mexico', '52'],
  ['NL', 'Netherlands', '31'], ['NZ', 'New Zealand', '64'], ['NG', 'Nigeria', '234'], ['PK', 'Pakistan', '92'], ['PE', 'Peru', '51'], ['PH', 'Philippines', '63'], ['PL', 'Poland', '48'],
  ['PT', 'Portugal', '351'], ['SA', 'Saudi Arabia', '966'], ['SG', 'Singapore', '65'], ['ZA', 'South Africa', '27'], ['KR', 'South Korea', '82'], ['ES', 'Spain', '34'],
  ['CH', 'Switzerland', '41'], ['TR', 'Turkey', '90'], ['AE', 'United Arab Emirates', '971'], ['GB', 'United Kingdom', '44'],
] as const;
export type PhoneCountry = (typeof PHONE_COUNTRIES)[number][0];

export const dialOf = (country: PhoneCountry): string => PHONE_COUNTRIES.find(([c]) => c === country)![2];

/** The pattern the browser checks on the part typed after the dialling code. */
export const nationalPattern = (country: PhoneCountry): string => (dialOf(country) === '1' ? '\\([2-9]\\d{2}\\) \\d{3}-\\d{4}' : '\\d{6,14}');

/** What the field shows while typing: "(727) 251-3874" for +1 countries, plain digits elsewhere (without the leading trunk 0, which Italy keeps). */
export function formatNational(country: PhoneCountry, value: string): string {
  let d = value.replace(/\D/g, '');
  if (dialOf(country) !== '1') return (country === 'IT' ? d : d.replace(/^0+/, '')).slice(0, 15 - dialOf(country).length);
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length <= 3) return d;
  return d.length <= 6 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** Splits a stored or pasted "+…" number into its country and the rest; a number without "+" is a US one. */
export function splitPhone(value: string): { country: PhoneCountry; rest: string } {
  const v = value.trim();
  if (!v.startsWith('+')) return { country: 'US', rest: v };
  const d = v.slice(1).replace(/\D/g, '');
  const match = [...PHONE_COUNTRIES].sort((a, b) => b[2].length - a[2].length).find(([, , dial]) => d.startsWith(dial));
  if (!match) return { country: 'US', rest: v };
  const country = match[2] === '1' ? 'US' : match[0];
  return { country, rest: d.slice(match[2].length) };
}

/** The stored form, or null when this is not a complete number of a listed country. */
export function parsePhone(value: string): string | null {
  const v = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(v)) return null;
  const all = v.replace(/\D/g, '');
  if (!v.startsWith('+') || all.startsWith('1')) {
    const d = all.length === 11 && all.startsWith('1') ? all.slice(1) : all;
    return /^[2-9]\d{9}$/.test(d) ? `+1 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : null;
  }
  const { country, rest } = splitPhone(v);
  const dial = dialOf(country);
  if (dial === '1' || !new RegExp(`^\\d{6,${15 - dial.length}}$`).test(rest)) return null;
  return `+${dial} ${rest}`;
}
