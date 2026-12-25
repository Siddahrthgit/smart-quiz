import type { MetadataRoute } from 'next';

const siteUrl = 'https://dia4ai.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin',
          '/dashboard',
          '/workspace',
          '/workplace',
          '/app',
          '/login',
          '/signup',
          '/projects',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
