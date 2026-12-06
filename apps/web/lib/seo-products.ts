import rawProducts from '@/data/seo-products.json';

export type SeoProduct = {
  slug: string;
  name: string;
  division: 'Learn Skills' | 'Do Business';
  category: string;
  status: 'Planned' | 'Enquiry';
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  metaTitle: string;
  metaDescription: string;
  summary: string;
  indexable: boolean;
  searchIntent: 'informational' | 'commercial-investigation';
  audience: string;
  imageAlt: string;
};

export const seoProducts = rawProducts as SeoProduct[];

export function getSeoProduct(slug: string): SeoProduct | undefined {
  return seoProducts.find((product) => product.slug === slug);
}

export function getRelatedSeoProducts(product: SeoProduct, limit = 4): SeoProduct[] {
  return seoProducts
    .filter((candidate) => candidate.slug !== product.slug &&
      candidate.division === product.division &&
      candidate.category === product.category)
    .slice(0, limit);
}

export function getProductFaqs(product: SeoProduct) {
  return [
    {
      question: `What is ${product.name}?`,
      answer: product.summary,
    },
    {
      question: `Who is ${product.name} intended for?`,
      answer: product.division === 'Learn Skills'
        ? `This planned learning resource is intended for students, beginners and working professionals interested in ${product.category.toLowerCase()}.`
        : `This enquiry-led service is intended for people and organizations with a defined ${product.category.toLowerCase()} requirement. The brief and inputs must be reviewed before scope is confirmed.`,
    },
    {
      question: `Can I order ${product.name} now?`,
      answer: product.status === 'Planned'
        ? 'This book is planned and is not currently available to purchase or download. Publication requires a reviewed edition, preview, references, rights checks and a verified delivery path.'
        : 'This listing is enquiry-only. It is not an online checkout or a guarantee of fulfilment. Dia4AI must confirm capability, scope, inputs, final price and delivery terms before any payment.',
    },
  ];
}
