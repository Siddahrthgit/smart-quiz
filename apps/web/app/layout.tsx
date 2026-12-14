import type { Metadata } from 'next';
import Script from 'next/script';
import { headers } from 'next/headers';
import './globals.css';
import DiaLauncher from '../components/DiaLauncher';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';
const ADSENSE_PUBLISHER_ID = 'ca-pub-7982762771578832';

export const metadata: Metadata = {
  metadataBase: new URL('https://dia4ai.com'),
  title: {
    default: 'Dia4AI | Give Dia a command. Get work done.',
    template: '%s | Dia4AI',
  },
  description:
    'Tell Dia what you need to get done. Get help with research, writing, planning and digital work, with available capabilities and limitations made clear.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: 'https://dia4ai.com/',
    siteName: 'Dia4AI',
    title: 'Dia4AI | Give Dia a command. Get work done.',
    description:
      'One command starts the work. Dia helps research, plan and create with available capabilities and clear limitations.',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: 'Dia4AI | Give Dia a command. Get work done.',
    description:
      'Tell Dia what you need. Get practical help with research, writing, planning and digital work.',
  },
  robots: {
    index: true,
    follow: true,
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
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`}
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
