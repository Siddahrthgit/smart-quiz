import type { Metadata } from 'next';
import Link from 'next/link';
import products from '@/data/seo-products.json';

export const metadata: Metadata = {
  title: 'Dia4AI product catalogue | Engineering, BIM, AI and business',
  description: 'Browse Dia4AI product guides across engineering, Revit, BIM, GIS, software, automation, research, design, business and professional learning.',
  alternates: { canonical: 'https://dia4ai.com/shop/catalogue' },
  robots: { index: false, follow: true },
  robots: { index: false, follow: true },
  openGraph: {
    type: 'website',
    url: 'https://dia4ai.com/shop/catalogue',
    siteName: 'Dia4AI',
    title: 'Dia4AI product and service catalogue',
    description: 'Explore the Dia4AI product directory and check the real availability status of every listing.',
  },
};

const groups = products.reduce<Record<string, typeof products>>((result, product) => {
  const key = `${product.division} · ${product.category}`;
  result[key] ??= [];
  result[key].push(product);
  return result;
}, {});

export default function ProductCatalogueIndexPage() {
  return (
    <main className="seo-product-page seo-catalogue-index">
      <nav className="seo-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Dia4AI</Link><span>/</span><Link href="/shop">AI Shop</Link><span>/</span><span>Product directory</span>
      </nav>
      <header className="seo-product-hero">
        <p className="seo-eyebrow">DIA4AI · PRODUCT DIRECTORY</p>
        <h1>Browse all product and service guides</h1>
        <p className="seo-product-summary">Explore 22 planned AI-written learning books and 30 enquiry-only non-book services. Each listing explains its intended scope and current availability; a listing is not a promise of checkout or fulfilment.</p>
        <div className="seo-product-actions">
          <Link className="seo-primary-link" href="/shop">Open AI Shop</Link>
          <Link className="seo-secondary-link" href="/dia">Ask Dia</Link>
        </div>
      </header>
      <section className="seo-content-section">
        <h2>Learn Skills · AI-written books</h2>
        <p>Structured learning resources for students, beginners and working professionals. Titles remain planned until reviewed editions and delivery are ready.</p>
        {Object.entries(groups).filter(([key]) => key.startsWith('Learn Skills')).map(([key, entries]) => (
          <section className="seo-directory-group" key={key}>
            <h3>{key.split(' · ')[1]}</h3>
            <ul>{entries.map((item) => (
              <li key={item.slug}>
                <Link href={`/shop/${item.slug}`}>{item.name}</Link>
                <span>{item.status}</span>
              </li>
            ))}</ul>
          </section>
        ))}
      </section>
      <section className="seo-content-section">
        <h2>Do Business · non-book products and services</h2>
        <p>Scoped non-book work across engineering, construction, software, automation, research, design, documents and industry. Every request requires a feasibility and scope check.</p>
        {Object.entries(groups).filter(([key]) => key.startsWith('Do Business')).map(([key, entries]) => (
          <section className="seo-directory-group" key={key}>
            <h3>{key.split(' · ')[1]}</h3>
            <ul>{entries.map((item) => (
              <li key={item.slug}>
                <Link href={`/shop/${item.slug}`}>{item.name}</Link>
                <span>{item.status}</span>
              </li>
            ))}</ul>
          </section>
        ))}
      </section>
      <footer className="seo-product-footer">
        <p>Not sure which option fits your requirement? Describe the outcome you want and Dia can help clarify the next step for supported tasks.</p>
        <Link className="seo-primary-link" href="/dia">Start with Dia</Link>
      </footer>
    </main>
  );
}
