import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import portal from '@/lib/portal/product-spec-images.json';
import site from '@/data/product-spec-images.json';
import { emailImage, skuImage } from '@/lib/portal/billing/email-image';

describe('product photos per size', () => {
  it('the portal copy matches the website list', () => { expect(portal).toEqual(site); });
  it('every listed photo exists', () => {
    const missing = Object.values(site as Record<string, Record<string, string>>).flatMap((m) => Object.values(m)).filter((f) => !existsSync(join(process.cwd(), 'public/product-images', f)));
    expect(missing).toEqual([]);
  });
  it('every listed photo has its e-mail copy (run scripts/gen-email-thumbs.py)', () => {
    const missing = Object.values(site as Record<string, Record<string, string>>).flatMap((m) => Object.values(m)).filter((f) => !existsSync(join(process.cwd(), 'public/email-images', f.replace(/\.[a-z]+$/i, '.jpg'))));
    expect(missing).toEqual([]);
  });
  it('an ordered line gets the photo of its own product only', () => {
    expect(emailImage('https://x.test', 'BPC-157-10MGX1', '10mg×1')).toMatch(/^https:\/\/x\.test\/email-images\/.+\.jpg$/);
    expect(emailImage('https://x.test', 'BPC-157-AMINOS-CAPSULES-60CTX1', '60ct×1')).toBeUndefined();
    // the admin order page shows the same photo from the site itself
    expect(skuImage('5-AMINO-1MQ-10MGX1', '10mg×1')).toBeDefined();
  });
});
