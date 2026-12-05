import type { MetadataRoute } from 'next';

const siteUrl = 'https://dia4ai.com';
const articleSlugs = [
  'solar-pv-foundation-quality-control',
  'turn-an-idea-into-a-clear-scope',
  'responsible-ai-for-engineering-work',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = [
    '',
    '/about',
    '/shop',
    '/build',
    '/services',
    '/learn',
    '/insights',
    '/support',
    '/legal',
    ...articleSlugs.map((slug) => `/insights/${slug}`),
  ];

  return publicPages.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date('2026-12-05T00:00:00Z'),
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path.startsWith('/insights') ? 0.8 : 0.6,
  }));
}
