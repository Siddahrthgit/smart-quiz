import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type PublicProduct = {
  slug: string;
  name: string;
  category: string;
  description: string;
  productType: 'download' | 'license' | 'external';
  fulfillmentStatus: 'ready' | 'partner' | 'external';
  price: { USD: number; NPR: number };
  currencyUpdatedAt: string;
  sampleAvailable: boolean;
  compatibility: string[];
  limitations: string[];
  licenseSummary: string;
  formats: string[];
  deliveryTerms: string;
  supportRefundTerms: string;
  checkoutEnabled: boolean;
};

const siteUrl = 'https://dia4ai.com';

async function getProduct(slug: string): Promise<PublicProduct | null> {
  const apiOrigin = (process.env.API_PROXY_TARGET || 'http://127.0.0.1:5000').replace(/\/$/, '');
  const response = await fetch(
    apiOrigin + '/api/shop/products/' + encodeURIComponent(slug),
    { cache: 'no-store' }
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Published product service returned HTTP ' + response.status);
  const payload = await response.json() as { product?: PublicProduct; checkoutEnabled?: boolean };
  return payload.product ? { ...payload.product, checkoutEnabled: payload.checkoutEnabled === true } : null;
}

function formatPrice(minor: number, currency: 'NPR' | 'USD') {
  return new Intl.NumberFormat(currency === 'NPR' ? 'en-NP' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}

function jsonLd(product: PublicProduct) {
  const url = siteUrl + '/products/' + encodeURIComponent(product.slug);
  const canPurchaseOnline = product.checkoutEnabled && product.productType === 'download' && product.fulfillmentStatus === 'ready';
  const offers = canPurchaseOnline ? [
    { priceCurrency: 'USD', price: (product.price.USD / 100).toFixed(2) },
    { priceCurrency: 'NPR', price: (product.price.NPR / 100).toFixed(2) },
  ].map(offer => ({
    '@type': 'Offer',
    availability: 'https://schema.org/InStock',
    ...offer,
    url,
  })) : undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    category: product.category,
    url,
    ...(offers ? { offers } : {}),
  };
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) {
    return {
      title: 'Product not found | Dia4AI',
      robots: { index: false, follow: true },
    };
  }
  const description = product.description.slice(0, 160);
  const canonical = '/products/' + encodeURIComponent(product.slug);
  return {
    title: product.name + ' | Dia4AI',
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      title: product.name + ' | Dia4AI',
      description,
      url: siteUrl + canonical,
      siteName: 'Dia4AI',
    },
    robots: { index: true, follow: true },
  };
}

export default async function PublicProductPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const schema = jsonLd(product);
  const schemaText = JSON.stringify(schema).replace(/</g, '\\u003c');
  const statusLabel = product.fulfillmentStatus === 'ready'
    ? 'Ready fulfilment'
    : product.fulfillmentStatus === 'partner'
      ? 'Partner fulfilment'
      : 'External fulfilment';

  return (
    <main className="public-product-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaText }} />
      <header className="public-product-nav">
        <Link href="/" className="public-product-brand"><span>D</span><b>Dia4AI</b></Link>
        <nav><Link href="/shop">Explore Our Collection</Link><Link href="/build">Have an Idea? Build It</Link></nav>
      </header>
      <article className="public-product-content">
        <p className="public-product-eyebrow">{product.category} · DIA4AI PRODUCT</p>
        <h1>{product.name}</h1>
        <p className="public-product-description">{product.description}</p>
        <div className="public-product-prices">
          <div><small>Listed price in NPR</small><strong>{formatPrice(product.price.NPR, 'NPR')}</strong></div>
          <div><small>Listed price in USD</small><strong>{formatPrice(product.price.USD, 'USD')}</strong></div>
        </div>
        <p className="public-product-status">{statusLabel} · {product.productType === 'download' ? 'Digital download' : product.productType === 'license' ? 'App licence' : 'External product'}</p>
        {!(product.checkoutEnabled && product.productType === 'download' && product.fulfillmentStatus === 'ready') ? <p className="public-product-note">These are catalogue reference prices, not an active online checkout offer. Ask Dia to confirm availability and fulfilment before making any payment.</p> : null}

        <section>
          <h2>Product details</h2>
          <p>{product.description}</p>
          <h3>Compatibility</h3>
          {product.compatibility.length ? <ul>{product.compatibility.map(value => <li key={value}>{value}</li>)}</ul> : <p>Compatibility details will be confirmed before purchase.</p>}
          <h3>Available formats</h3>
          {product.formats.length ? <ul>{product.formats.map(value => <li key={value}>{value}</li>)}</ul> : <p>Formats will be confirmed before purchase.</p>}
          <h3>Limitations and exclusions</h3>
          {product.limitations.length ? <ul>{product.limitations.map(value => <li key={value}>{value}</li>)}</ul> : <p>No additional limitations are listed. Confirm suitability and scope before purchase.</p>}
          <h3>Licence and use</h3>
          <p>{product.licenseSummary || 'Licence terms will be confirmed before purchase.'}</p>
          <h3>Delivery</h3>
          <p>{product.deliveryTerms || 'Delivery terms will be confirmed before purchase.'}</p>
          <h3>Support and refunds</h3>
          <p>{product.supportRefundTerms || 'Support and refund terms will be confirmed before purchase.'}</p>
          {product.sampleAvailable ? <p className="public-product-note"><a href={'/api/shop/products/'+encodeURIComponent(product.slug)+'/sample'} target="_blank" rel="noopener noreferrer">Open the genuine product sample ↗</a></p> : <p className="public-product-note">No public sample is currently listed for this product.</p>}
        </section>
        <div className="public-product-actions">
          <Link href="/shop">Back to the collection</Link>
          <Link href={'/build?goal=' + encodeURIComponent('I want to understand and use ' + product.name + '. Explain the published product details, fit, limitations and any questions I should confirm before purchase.')}>Ask Dia about this product</Link>
        </div>
        <p className="public-product-disclaimer">Product information, fulfilment and price are based on the published catalogue record. Review all terms and confirm the final order details before payment. Purchased app access and paid downloads remain subject to server-side payment verification.</p>
      </article>
      <style>{`
        .public-product-page{min-height:100vh;background:#f7faff;color:#102044;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
        .public-product-nav{max-width:1120px;margin:auto;padding:18px 24px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #dce5f2;gap:18px}
        .public-product-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:#102044}.public-product-brand span{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#2056ff,#7b2cf5);color:white;font-size:22px;font-weight:800}
        .public-product-nav nav{display:flex;gap:18px;flex-wrap:wrap;font-size:12px}.public-product-nav a{color:#31528b;text-decoration:none}
        .public-product-content{max-width:900px;margin:0 auto;padding:56px 24px 80px}.public-product-eyebrow{font-size:11px;letter-spacing:1.5px;font-weight:800;color:#536b95;text-transform:uppercase}
        .public-product-content h1{font-size:clamp(36px,6vw,58px);line-height:1.05;letter-spacing:-1.8px;color:#142c58;margin:18px 0}
        .public-product-description{max-width:760px;color:#5e6f8c;font-size:16px;line-height:1.8}
        .public-product-prices{display:flex;gap:14px;flex-wrap:wrap;margin:26px 0 12px}.public-product-prices div{min-width:190px;padding:16px 18px;border:1px solid #d9e3f2;border-radius:14px;background:white;display:grid;gap:7px}.public-product-prices small{font-size:11px;color:#687b99}.public-product-prices strong{font-size:22px;color:#173b85}
        .public-product-status{font-size:12px;color:#49628b}.public-product-content section{margin-top:34px;padding:26px;border:1px solid #dce5f2;border-radius:18px;background:white}.public-product-content h2{font-size:25px;color:#183563}.public-product-content h3{font-size:16px;color:#24447b;margin:24px 0 8px}.public-product-content section p,.public-product-content li{font-size:13px;line-height:1.8;color:#5e6f8c}.public-product-content ul{padding-left:20px}
        .public-product-note{padding:12px 14px;border-radius:10px;background:#f1f5ff;border:1px solid #d8e2f5}.public-product-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}.public-product-actions a{padding:12px 16px;border-radius:999px;background:#2056ff;color:white;text-decoration:none;font-size:12px;font-weight:750}.public-product-actions a+ a{background:#fff;border:1px solid #cbd8ee;color:#284b87}.public-product-disclaimer{font-size:11px;line-height:1.7;color:#78869e;margin-top:25px}
        @media(max-width:600px){.public-product-nav{align-items:flex-start;flex-direction:column}.public-product-content{padding-top:38px}.public-product-content section{padding:18px}}
      `}</style>
    </main>
  );
}
