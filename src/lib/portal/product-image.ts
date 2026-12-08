import thumbs from './product-thumbs.json';

const IMAGES = thumbs as Record<string, string>;

/** The picture file of a product. The website sometimes names a product page after its sizes, so an exact slug is tried first and then a sized one. */
export const productImage = (slug: string): string | undefined =>
  IMAGES[slug] ?? IMAGES[Object.keys(IMAGES).find((k) => k.startsWith(`${slug}-`) && /^\d/.test(k.slice(slug.length + 1))) ?? ''];

/** The product an invoice line is for. A line only carries text such as "B12 - 10mg", so the longest product name it starts with is taken; a fee line matches nothing. */
export const lineProduct = <T extends { name: string; slug: string }>(description: string, products: readonly T[]): T | undefined =>
  products.filter((p) => description.toLowerCase().startsWith(p.name.toLowerCase()) && !/^[a-z0-9]/i.test(description.slice(p.name.length))).sort((a, b) => b.name.length - a.name.length)[0];
