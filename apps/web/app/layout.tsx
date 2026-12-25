import type { Metadata } from 'next';
import Script from 'next/script';
import { headers } from 'next/headers';
import './globals.css';
import DiaLauncher from '../components/DiaLauncher';
import AdSenseLoader from '../components/adsense-loader';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';

export const metadata: Metadata = {
  metadataBase: new URL('https://dia4ai.com'),
  alternates: { canonical: 'https://dia4ai.com' },
  robots: { index: true, follow: true },
  title: 'Dia4AI — One AI. Every Possibility.',
  description: 'An affordable AI ecosystem: shop ready-made AI products, work with Dia as your everyday assistant, and customize workflows and create solutions around your needs.',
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
        <DiaLauncher />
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
        <AdSenseLoader />
      </body>
    </html>
  );
}
