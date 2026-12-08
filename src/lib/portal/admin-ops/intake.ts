import type { BusinessType } from './model';

/**
 * The self-service application form stores its answers as lines of text in the application's message ("Business type: Research Institution", ...).
 * This reads them back as labelled fields (display only: nothing here is written anywhere) and derives a review priority from the expected volume.
 */
export type Priority = 'high' | 'medium' | 'standard';
export type Intake = {
  businessType: string | null; state: string | null; volume: string | null; products: string | null; contactMethod: string | null; attested: boolean; notes: string | null;
  priority: Priority | null; tier: number | null;
};

const LABELS: Record<string, keyof Omit<Intake, 'priority' | 'tier' | 'attested'> | 'attest'> = {
  'business type': 'businessType', 'state': 'state', 'expected monthly volume': 'volume', 'products of interest': 'products',
  'preferred contact method': 'contactMethod', 'research-use attestation': 'attest', 'notes': 'notes',
};

/** Returns null for anything that is not a self-service application (for example one staff typed in by hand). */
export function parseIntake(message: string | null | undefined): Intake | null {
  if (!message || !/^self-service application/i.test(message.trim())) return null;
  const out: Intake = { businessType: null, state: null, volume: null, products: null, contactMethod: null, attested: false, notes: null, priority: null, tier: null };
  let last: keyof typeof out | null = null;
  for (const line of message.split(/\r?\n/).slice(1)) {
    const m = /^([A-Za-z][A-Za-z -]{2,40}):\s*(.*)$/.exec(line);
    const key = m ? LABELS[m[1]!.trim().toLowerCase()] : undefined;
    if (m && key) {
      const v = m[2]!.trim();
      if (key === 'attest') { out.attested = /accepted/i.test(v); last = null; } else { out[key] = v === '' || /^not given$/i.test(v) ? null : v; last = key; }
    } else if (last === 'notes' && out.notes !== null) out.notes += `\n${line}`; // notes may run over several lines
  }
  const t = out.volume ? /tier\s*(\d)/i.exec(out.volume) : null;
  const start = out.volume ? /start tier|^1\s*[–-]\s*9\b/i.test(out.volume) : false;
  out.tier = t ? Number(t[1]) : start ? 0 : null;
  out.priority = out.tier === null ? null : out.tier >= 3 ? 'high' : out.tier >= 1 ? 'medium' : 'standard';
  return out;
}

export const PRIORITY_LABEL: Record<Priority, string> = { high: 'High', medium: 'Medium', standard: 'Standard' };
export const PRIORITY_RANK: Record<Priority, number> = { high: 3, medium: 2, standard: 1 };

/** The form's business types mapped onto the platform's business types (used to pre-fill the field). */
export const FORM_TYPE_MAP: Record<string, BusinessType> = {
  'compounding pharmacy': 'pharmacy', 'wellness clinic': 'clinic', 'medical spa': 'clinic', 'licensed distributor': 'distributor', 'research institution': 'research',
  'functional medicine practice': 'medical_practice', 'anti-aging / longevity practice': 'medical_practice', 'other licensed professional': 'other',
};
