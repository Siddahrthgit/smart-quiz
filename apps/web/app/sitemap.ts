import type { MetadataRoute } from 'next';

const siteUrl = 'https://dia4ai.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = ['/', '/shop', '/build', '/dia'];
  const pages: MetadataRoute.Sitemap = staticPaths.map(path => ({
    url: siteUrl + path,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
  try {
    const apiOrigin = (process.env.API_PROXY_TARGET || 'http://127.0.0.1:5000').replace(/\/$/, '');
    const response = await fetch(apiOrigin + '/api/shop/products', { cache: 'no-store' });
    if (!response.ok) return pages;
    const payload = await response.json() as { products?: Array<{ slug?: string; updatedAt?: string }> };
    const products = Array.isArray(payload.products) ? payload.products : [];
    return pages.concat(products.filter(item => typeof item.slug === 'string').map(item => ({
      url: siteUrl + '/products/' + encodeURIComponent(item.slug!),
      lastModified: item.updatedAt ? new Date(item.updatedAt) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })));
  } catch {
    return pages;
  }
}
