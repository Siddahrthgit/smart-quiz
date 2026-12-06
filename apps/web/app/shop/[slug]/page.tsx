import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getProductFaqs,
  getRelatedSeoProducts,
  getSeoProduct,
  seoProducts,
} from '@/lib/seo-products';

const siteUrl = 'https://dia4ai.com';

export function generateStaticParams() {
  return seoProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getSeoProduct(slug);
  if (!product) return {};

  const canonical = `${siteUrl}/shop/${product.slug}`;
  return {
    title: product.metaTitle,
    description: product.metaDescription,
    keywords: [product.primaryKeyword, ...product.secondaryKeywords, ...product.longTailKeywords],
    alternates: { canonical },
    robots: {
      index: product.indexable,
      follow: true,
      googleBot: { index: product.indexable, follow: true },
    },
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: 'Dia4AI',
      title: product.metaTitle,
      description: product.metaDescription,
    },
    twitter: {
      card: 'summary',
      title: product.metaTitle,
      description: product.metaDescription,
    },
  };
}

export default async function SeoProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getSeoProduct(slug);
  if (!product) notFound();

  const faqs = getProductFaqs(product);
  const related = getRelatedSeoProducts(product);
  const canonical = `${siteUrl}/shop/${product.slug}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: product.name,
    description: product.metaDescription,
    url: canonical,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: 'Dia4AI', url: siteUrl },
    about: [product.primaryKeyword, ...product.secondaryKeywords],
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
        { '@type': 'ListItem', position: 2, name: 'AI Shop', item: `${siteUrl}/shop` },
        { '@type': 'ListItem', position: 3, name: product.name, item: canonical },
      ],
    },
  };

  return (
    <main className="seo-product-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <nav className="seo-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Dia4AI</Link><span>/</span><Link href="/shop">AI Shop</Link><span>/</span><span>{product.name}</span>
      </nav>
      <header className="seo-product-hero">
        <p className="seo-eyebrow">{product.division} · {product.category}</p>
        <p className="seo-status">{product.status === 'Planned' ? 'Planned learning resource' : 'Enquiry-only service'}</p>
        <h1>{product.name}</h1>
        <p className="seo-product-summary">{product.summary}</p>
        <div className="seo-product-actions">
          <Link className="seo-primary-link" href="/dia">Discuss your requirements with Dia</Link>
          <Link className="seo-secondary-link" href="/shop">Browse all products</Link>
        </div>
      </header>
      <section className="seo-content-section">
        <h2>About {product.name}</h2>
        <p>{product.summary} Dia4AI provides this catalogue page so visitors can understand the intended scope and check the current release status before making a decision.</p>
        <h2>Who this is for</h2>
        <p>{product.division === 'Learn Skills'
          ? `This planned learning resource is intended for students, beginners and working professionals who want a structured introduction to ${product.category.toLowerCase()}.`
          : `This enquiry-led service is intended for individuals and organizations with a defined ${product.category.toLowerCase()} requirement. Share the relevant brief, source files, constraints and expected deliverable so feasibility can be reviewed.`}</p>
        <h2>Scope and quality checks</h2>
        <ul>
          <li>Confirm the task, source material, assumptions and required output before work begins.</li>
          <li>Check technical accuracy, completeness and limitations against the agreed acceptance criteria.</li>
          <li>Do not treat AI-generated engineering, safety, legal or financial material as certified professional advice. Qualified review is required where applicable.</li>
        </ul>
        <h2>Availability</h2>
        <p>{product.status === 'Planned'
          ? 'This book is planned and is not currently available to purchase or download. It will only be marked available after an edition is researched, reviewed, rights-checked, previewed and connected to a verified delivery process.'
          : 'This service is currently enquiry-only. This page does not provide checkout, payment collection or guaranteed fulfilment. Dia4AI must first confirm that the requested work can be delivered, then agree the scope, final price and delivery terms.'}</p>
      </section>
      <section className="seo-content-section seo-faq-section">
        <h2>Frequently asked questions</h2>
        {faqs.map((faq) => (
          <article key={faq.question}>
            <h3>{faq.question}</h3>
            <p>{faq.answer}</p>
          </article>
        ))}
      </section>
      {related.length > 0 && (
        <section className="seo-content-section">
          <h2>Related {product.category} resources</h2>
          <ul className="seo-related-list">
            {related.map((item) => <li key={item.slug}><Link href={`/shop/${item.slug}`}>{item.name}</Link><span>{item.status}</span></li>)}
          </ul>
        </section>
      )}
      <footer className="seo-product-footer">
        <p>Explore the catalogue or describe the outcome you need. Dia can help clarify the next step for supported tasks.</p>
        <Link className="seo-primary-link" href="/dia">Start with Dia</Link>
      </footer>
    </main>
  );
}
