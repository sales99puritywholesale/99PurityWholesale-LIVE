import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import portal from '@/lib/portal/product-spec-images.json';
import site from '@/data/product-spec-images.json';

describe('product photos per size', () => {
  it('the portal copy matches the website list', () => { expect(portal).toEqual(site); });
  it('every listed photo exists', () => {
    const missing = Object.values(site as Record<string, Record<string, string>>).flatMap((m) => Object.values(m)).filter((f) => !existsSync(join(process.cwd(), 'public/product-images', f)));
    expect(missing).toEqual([]);
  });
});
