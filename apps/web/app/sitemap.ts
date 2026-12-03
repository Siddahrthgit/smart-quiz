import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

const siteUrl = 'https://dia4ai.com';
const publicPaths = ['/', '/shop', '/build', '/dia', '/support', '/legal', '/business', '/services'];

type PublishedProduct = { slug?: string };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = publicPaths.map(path => ({
    url: siteUrl + path,
  }));

  const apiOrigin = (process.env.API_PROXY_TARGET || 'http://127.0.0.1:5000').replace(/\/$/, '');
  try {
    const response = await fetch(apiOrigin + '/api/shop/products', { cache: 'no-store' });
    if (response.ok) {
      const payload = await response.json() as { products?: PublishedProduct[] };
      const products = Array.isArray(payload.products) ? payload.products : [];
      for (const product of products) {
        if (typeof product.slug === 'string' && /^[a-z0-9][a-z0-9-]{2,80}$/.test(product.slug)) {
          entries.push({ url: siteUrl + '/products/' + encodeURIComponent(product.slug) });
        }
      }
    }
  } catch {
    // Keep the static public URLs; do not invent product URLs when the catalogue API is unavailable.
  }

  return entries;
}
