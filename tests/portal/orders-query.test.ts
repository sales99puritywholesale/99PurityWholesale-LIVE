import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTER, matchesFilter, parseOrdersQuery } from '@/lib/portal/admin-ops/orders-query';

const ORG = '11111111-1111-4111-8111-111111111111';
const row = { order_id: ORG, order_number: 'ORD-00001004', status: 'confirmed', total_cents: 100, created_at: '2026-11-11T10:00:00Z', organization_id: ORG, organization_name: 'Test Lab A', organization_code: 'TEST-A', items: 2, fulfillment: 'live' as const };

describe('parseOrdersQuery', () => {
  it('defaults when nothing is given', () => {
    expect(parseOrdersQuery({})).toEqual({ ...DEFAULT_FILTER, status: '' });
  });
  it('accepts known values and ignores anything else (a hand-edited link never reaches the database as-is)', () => {
    expect(parseOrdersQuery({ tab: 'processing', status: 'shipped', org: ORG, ful: 'live', sort: 'high', q: '  lab  ', page: '3' })).toEqual({ group: 'processing', status: 'shipped', org: ORG, ful: 'live', q: 'lab', sort: 'high', page: 3 });
    expect(parseOrdersQuery({ tab: 'x', status: "'; drop table", org: 'not-a-uuid', ful: 'z', sort: 'random', page: '-4' })).toEqual({ ...DEFAULT_FILTER, status: '' });
    expect(parseOrdersQuery({ q: 'a'.repeat(500) }).q).toHaveLength(100);
  });
});

describe('matchesFilter (same rules as the database function)', () => {
  it('groups: In Processing covers confirmed, processing and shipped', () => {
    expect(matchesFilter(row, { ...DEFAULT_FILTER, group: 'processing' })).toBe(true);
    expect(matchesFilter(row, { ...DEFAULT_FILTER, group: 'placed' })).toBe(false);
  });
  it('search matches order number, organization name and code, ignoring case', () => {
    for (const q of ['ord-00001004', 'test lab', 'test-a']) expect(matchesFilter(row, { ...DEFAULT_FILTER, q })).toBe(true);
    expect(matchesFilter(row, { ...DEFAULT_FILTER, q: 'nothing' })).toBe(false);
  });
  it('fulfillment and organization filters', () => {
    expect(matchesFilter(row, { ...DEFAULT_FILTER, ful: 'live' })).toBe(true);
    expect(matchesFilter(row, { ...DEFAULT_FILTER, ful: 'none' })).toBe(false);
    expect(matchesFilter(row, { ...DEFAULT_FILTER, org: '22222222-2222-4222-8222-222222222222' })).toBe(false);
  });
});
