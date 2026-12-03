import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/admin/',
        '/app/',
        '/dashboard/',
        '/workspace/',
        '/workplace/',
        '/results/',
        '/quiz/',
      ],
    },
    sitemap: 'https://dia4ai.com/sitemap.xml',
    host: 'https://dia4ai.com',
  };
}
