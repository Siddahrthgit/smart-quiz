import type { MetadataRoute } from 'next';

const SITE_URL = 'https://dia4ai.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/',
        '/app/',
        '/dashboard/',
        '/workspace/',
        '/workplace/',
        '/results/',
        '/quiz/',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
