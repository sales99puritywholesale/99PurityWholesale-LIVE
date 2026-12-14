import productsData from '@/data/products.json';
import listedSlugs from '@/data/listed-products.json';

/**
 * The website lists only what the portal shop sells (owner decision 2026-12-14). The other products keep their own pages (their
 * addresses are indexed), but are left out of the catalog, category pages, related products, search and the certificate list.
 * To show a product again, add its slug to src/data/listed-products.json once it has a price in the portal.
 */
const LISTED = new Set<string>(listedSlugs);
export const isListed = (slug: string): boolean => LISTED.has(slug);
export const listedProducts = productsData.filter((p) => LISTED.has(p.slug));
