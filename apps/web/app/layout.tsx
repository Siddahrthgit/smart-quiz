import type { Metadata } from 'next';
import Script from 'next/script';
import { headers } from 'next/headers';
import './globals.css';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';
const ADSENSE_PUBLISHER_ID = 'ca-pub-7982762771578832';
const SITE_URL = 'https://dia4ai.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Dia4AI — One AI. Every Possibility.',
    template: '%s | Dia4AI',
  },
  description:
    'Dia4AI is a unified AI platform and AI app shop for engineering, business, education, research, software and design. Explore ready-made AI products or build your idea with Dia.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Dia4AI',
    title: 'Dia4AI — One AI. Every Possibility.',
    description:
      'Explore ready-made AI products or build your idea with Dia across engineering, business, education, research, software and design.',
  },
  twitter: {
    card: 'summary',
    title: 'Dia4AI — One AI. Every Possibility.',
    description:
      'A unified AI platform and AI app shop. Explore products or build your idea with Dia.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Dia4AI',
  url: SITE_URL,
  logo: `${SITE_URL}/icon`,
  description:
    'Unified AI platform and AI app shop for engineering, business, education, research, software and design.',
  brand: {
    '@type': 'Brand',
    name: 'Dia4AI',
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Dia4AI',
  url: SITE_URL,
  description:
    'Unified AI platform and AI app shop. Explore ready-made products or build your idea with Dia.',
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/shop?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const requestHeaders = await headers();
  const hostname = (requestHeaders.get('x-forwarded-host') || requestHeaders.get('host') || '').split(':')[0].toLowerCase();
  const isLegacyIntegratediaHost = hostname === 'integratedia.duckdns.org';

  return (
    <html lang="en">
      <head>
        <Script
          id="dia4ai-organization-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Script
          id="dia4ai-website-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body>
        {isLegacyIntegratediaHost && (
          <div className="legacy-transfer-banner" role="status">
            <span>This website has been transferred to</span>
            <a href="https://dia4ai.com" aria-label="Visit the new Dia4AI website">Dia4AI.com ↗</a>
          </div>
        )}
        {children}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            window.gtag = gtag;
            window.gtag('js', new Date());
            window.gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`}
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
