import { describe, expect, it } from 'vitest';
import { matchPayments, parseMoney, readStatement, type Matchable } from '@/lib/portal/billing/statement';

const pay = (o: Partial<Matchable>): Matchable => ({
  payment_id: 'p1', status: 'reported', claimed_cents: 11800, confirmed_cents: null, reference: 'ACH-998221', sent_on: '2026-12-06', created_at: '2026-12-06T20:14:00Z',
  invoice_number: 'INV-00001027', organization_name: 'Test Lab A', ...o,
});

describe('bank statement import', () => {
  it('reads incoming lines only, past preamble rows, quotes and money formats', () => {
    const r = readStatement('Account activity\r\nPosting Date,Description,Amount\r\n12/06/2026,"ACH, ref ACH-998221",118.00\r\n12/07/2026,Fee,-5.00\r\n"Dec 8, 2026",Zelle,"$1,000.00"\r\n');
    expect(r).toEqual({ lines: [{ date: '2026-12-06', cents: 11800, text: 'ACH, ref ACH-998221' }, { date: '2026-12-08', cents: 100000, text: 'Zelle' }] });
    expect(parseMoney('(40.00)')).toBe(-4000);
    expect(parseMoney('abc')).toBeNull();
    expect(readStatement('a,b\n1,2')).toHaveProperty('error');
  });
  it('tells a named match from an amount-only one, and never uses a line twice', () => {
    const lines = [{ date: '2026-12-06', cents: 11800, text: 'ref ach 998221' }];
    expect(matchPayments([pay({})], lines).get('p1')?.level).toBe('found');
    expect(matchPayments([pay({ reference: null, organization_name: 'Zed', invoice_number: 'INV-9' })], lines).get('p1')?.level).toBe('possible');
    expect(matchPayments([pay({}), pay({ payment_id: 'p2' })], lines).size).toBe(1);
    const taken = matchPayments([pay({ payment_id: 'old', status: 'confirmed', confirmed_cents: 11800 }), pay({})], lines);
    expect([...taken.keys()]).toEqual(['old']);
    expect(matchPayments([pay({ sent_on: '2026-10-01' })], lines).size).toBe(0);
  });
});
