import type { MetadataRoute } from 'next';

const SITE_URL = 'https://dia4ai.com';

// Keep this list limited to existing, canonical pages intended for search.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/shop` },
    { url: `${SITE_URL}/support` },
    { url: `${SITE_URL}/legal` },
  ];
}
