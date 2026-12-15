import { describe, expect, it } from 'vitest';
import { packLabel, sizeChip } from '@/lib/portal/pack-label';

describe('size wording', () => {
  it('spells out kits and the needle pack, and leaves everything else alone', () => {
    expect(packLabel('10mg×10')).toBe('10mg × 10 vials per kit');
    expect(packLabel('5mg+5mg×10')).toBe('5mg+5mg × 10 vials per kit');
    expect(packLabel('BAC Water - 3ml×10')).toBe('BAC Water - 3ml × 10 vials per kit');
    expect(packLabel('10pk×1')).toBe('1 pack of 10 needles');
    expect(packLabel('10mg×1')).toBe('10mg×1'); // an old single-vial order keeps what was bought
    expect(sizeChip('10mg×10')).toBe('10mg × 10');
    expect(sizeChip('10pk×1')).toBe('1 pack of 10 needles');
  });
});
