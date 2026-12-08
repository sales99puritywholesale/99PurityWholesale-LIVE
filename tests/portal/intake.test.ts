import { describe, expect, it } from 'vitest';
import { parseIntake } from '@/lib/portal/admin-ops/intake';

const MSG = 'Self-service application\nBusiness type: Research Institution\nState: Florida\nExpected monthly volume: 20–39 kits/month (Tier 2)\nProducts of interest: All\nPreferred contact method: Text / WhatsApp\nResearch-use attestation: accepted';

describe('parseIntake', () => {
  it('reads the labelled answers and derives a priority from the volume tier', () => {
    const i = parseIntake(MSG)!;
    expect(i).toMatchObject({ businessType: 'Research Institution', state: 'Florida', products: 'All', contactMethod: 'Text / WhatsApp', attested: true, tier: 2, priority: 'medium' });
  });
  it('maps the tiers: start tier is standard, tier 3 is high', () => {
    expect(parseIntake(MSG.replace('20–39 kits/month (Tier 2)', '1–9 kits/month (Start Tier)'))).toMatchObject({ tier: 0, priority: 'standard' });
    expect(parseIntake(MSG.replace('20–39 kits/month (Tier 2)', '40+ kits/month (Tier 3)'))).toMatchObject({ tier: 3, priority: 'high' });
  });
  it('keeps multi-line notes and treats "not given" as empty', () => {
    const i = parseIntake(`${MSG.replace('Text / WhatsApp', 'not given')}\nNotes: first line\nsecond line`)!;
    expect(i.contactMethod).toBeNull();
    expect(i.notes).toBe('first line\nsecond line');
  });
  it('returns null for anything that is not a self-service application', () => {
    expect(parseIntake('Hello, please call me')).toBeNull();
    expect(parseIntake(null)).toBeNull();
  });
});
