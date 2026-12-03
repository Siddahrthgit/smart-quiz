import type { Metadata } from 'next';
import Script from 'next/script';
import { headers } from 'next/headers';
import './globals.css';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';

const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Dia4AI',
      url: 'https://dia4ai.com/',
      description: 'A unified AI platform and ecosystem for apps, tools, digital products and custom project planning.',
    },
    {
      '@type': 'WebSite',
      name: 'Dia4AI',
      url: 'https://dia4ai.com/',
      publisher: { '@type': 'Organization', name: 'Dia4AI' },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://dia4ai.com'),
  title: {
    default: 'Dia4AI — AI Apps, Tools & Real Work',
    template: '%s | Dia4AI',
  },
  description: 'Explore AI apps and digital products for engineering, business, education, research, software and creative work. Plan custom solutions with Dia. One AI. Every Possibility.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: 'https://dia4ai.com/',
    siteName: 'Dia4AI',
    title: 'Dia4AI — AI Apps, Tools & Real Work',
    description: 'Explore AI apps and digital products for engineering, business, education, research, software and creative work. Plan custom solutions with Dia.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dia4AI — AI Apps, Tools & Real Work',
    description: 'Explore AI apps and digital products for engineering, business, education, research, software and creative work.',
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
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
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
      </body>
    </html>
  );
}
