import type { MetadataRoute } from 'next';

const SITE_URL = 'https://dia4ai.com';

// Include only public pages that currently exist and are intended for discovery.
// Omit lastModified until content updates are tracked reliably.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/support`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/legal`, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
