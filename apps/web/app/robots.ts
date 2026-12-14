import type { MetadataRoute } from 'next';

const SITE_URL = 'https://dia4ai.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/app',
        '/app/*',
        '/dashboard',
        '/dashboard/*',
        '/dia',
        '/dia/*',
        '/learn',
        '/learn/*',
        '/login',
        '/login/*',
        '/signup',
        '/signup/*',
        '/projects',
        '/projects/*',
        '/quiz',
        '/quiz/*',
        '/results',
        '/results/*',
        '/workspace',
        '/workspace/*',
        '/workplace',
        '/workplace/*',
        '/business/workspace',
        '/business/workspace/*',
        '/business/review',
        '/business/review/*',
        '/business/studio',
        '/business/studio/*',
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}