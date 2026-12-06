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
          '/admin/',
          '/app/',
          '/dashboard/',
          '/dia/',
          '/login',
          '/signup',
          '/workspace/',
          '/workplace/',
          '/business/workspace/',
        ],
      },
      {
        userAgent: 'Mediapartners-Google',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/app/',
          '/dashboard/',
          '/dia/',
          '/login',
          '/signup',
          '/workspace/',
          '/workplace/',
          '/business/workspace/',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
