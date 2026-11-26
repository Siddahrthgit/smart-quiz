import type { MetadataRoute } from 'next';
import { seoProducts } from '@/lib/seo-products';

const siteUrl = 'https://dia4ai.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/shop`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/shop/catalogue`, changeFrequency: 'weekly', priority: 0.85 },
  ];

  // Only pages explicitly approved as indexable are submitted to search engines.
  // Planned books and enquiry-only services remain noindex until fulfilment is verified.
  const approvedProductPages: MetadataRoute.Sitemap = seoProducts
    .filter((product) => product.indexable)
    .map((product) => ({
      url: `${siteUrl}/shop/${product.slug}`,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  return [...staticPages, ...approvedProductPages];
}
