import type { Metadata } from 'next';
import Script from 'next/script';
import AdSenseLoader from '../components/adsense-loader';
import { headers } from 'next/headers';
import './globals.css';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';

export const metadata: Metadata = {
  metadataBase: new URL('https://dia4ai.com'),
  title: 'Dia4AI — One AI. Every Possibility.',
  description: 'Explore practical AI tools, learning resources and project guides. Plan a custom solution with clear scope, deliverables and pricing before you commit.',
  alternates: { canonical: 'https://dia4ai.com' },
  robots: { index: true, follow: true },
  openGraph: { type: 'website', url: 'https://dia4ai.com', siteName: 'Dia4AI', title: 'Dia4AI — One AI. Every Possibility.', description: 'Practical AI tools, project guides and a clear path from idea to outcome.' },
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
