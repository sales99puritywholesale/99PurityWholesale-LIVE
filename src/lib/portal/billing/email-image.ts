import sizes from '@/lib/portal/product-spec-images.json';
import thumbs from '@/lib/portal/product-thumbs.json';
import { sizeImage } from '@/lib/portal/product-image';

const SLUGS = [...new Set([...Object.keys(thumbs), ...Object.keys(sizes)])].sort((a, b) => b.length - a.length);

/**
 * The product photo of an ordered line, found from its SKU (product slug, then the strength). The strength must follow the slug, so the SKU of a longer
 * product name (a "bpc-157 ... capsules") never borrows the photo of a shorter one. Undefined when the product has no photo.
 */
export function skuImage(sku: string, spec: string): string | undefined {
  const s = sku.toLowerCase();
  const slug = SLUGS.find((k) => s.startsWith(`${k}-`) && /^\d/.test(s.slice(k.length + 1)));
  return slug ? sizeImage(slug, spec) : undefined;
}

/** The same photo as the small JPEG that e-mail programs can show. */
export function emailImage(origin: string, sku: string, spec: string): string | undefined {
  const file = skuImage(sku, spec);
  return file ? `${origin}/email-images/${encodeURIComponent(file.replace(/\.[a-z]+$/i, '.jpg'))}` : undefined;
}
