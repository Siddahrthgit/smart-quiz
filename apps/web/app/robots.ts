import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/app/', '/login'],
    },
    sitemap: 'https://dia4ai.com/sitemap.xml',
    host: 'https://dia4ai.com',
  };
}
