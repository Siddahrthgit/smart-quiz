import type { MetadataRoute } from 'next';

const siteUrl = 'https://dia4ai.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: '', priority: 1, changeFrequency: 'weekly' as const },
    { path: '/learn', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/learn/ai-study-assistant', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/learn/study-pdf-with-ai', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/learn/quiz-practice', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/engineering', priority: 0.85, changeFrequency: 'monthly' as const },
    { path: '/engineering/qa-qc-documentation', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/engineering/boq-quantity-estimation', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/build', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/shop', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/business', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/support', priority: 0.4, changeFrequency: 'monthly' as const },
  ];

  return pages.map((page) => ({
    url: `${siteUrl}${page.path}`,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
