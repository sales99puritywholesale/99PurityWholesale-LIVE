import { describe, expect, it } from 'vitest';
import { formatNational, parsePhone, splitPhone } from '@/lib/portal/phone';
import { shipEntries } from '@/lib/portal/ship-to';

describe('mobile number', () => {
  it('accepts a complete US number however it is typed', () => {
    for (const v of ['(727) 251-3874', '7272513874', '+1 (727) 251-3874', '1-727-251-3874']) expect(parsePhone(v)).toBe('+1 (727) 251-3874');
    for (const v of ['', '12345', '(127) 251-3874', '727251387x', '+1 12345']) expect(parsePhone(v)).toBeNull();
  });
  it('accepts numbers of other listed countries, and only complete ones', () => {
    expect(parsePhone('+44 7911123456')).toBe('+44 7911123456');
    expect(parsePhone('+971 501234567')).toBe('+971 501234567');
    for (const v of ['+44 123', '+999 1234567890', '+44 1234567890123456']) expect(parsePhone(v)).toBeNull();
  });
  it('lays the number out for its country and reads it back', () => {
    expect(formatNational('US', '727251')).toBe('(727) 251');
    expect(formatNational('GB', '07911 123456')).toBe('7911123456');
    expect(splitPhone('+92 3001234567')).toEqual({ country: 'PK', rest: '3001234567' });
    expect(splitPhone('+1 (727) 251-3874').country).toBe('US');
  });
  it('lists an address in reading order whatever order the database gives', () => {
    expect(shipEntries({ city: 'Tampa', name: 'A', phone: '+1', line1: 'B' }).map(([k]) => k)).toEqual(['name', 'line1', 'city', 'phone']);
  });
});
