import type { Metadata } from 'next';
import Script from 'next/script';
import { headers } from 'next/headers';
import './globals.css';
import DiaLauncher from '../components/DiaLauncher';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';
const ADSENSE_PUBLISHER_ID = 'ca-pub-7982762771578832';
const SITE_URL = 'https://dia4ai.com';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Dia4AI | AI Study Assistant, PDF Learning & Quiz Practice',
    template: '%s | Dia4AI',
  },
  description: 'Learn from PDFs, practise with quizzes, explore research and plan projects with Dia4AI — a connected AI learning and growth platform.',
  applicationName: 'Dia4AI',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'Dia4AI',
    title: 'Dia4AI | AI Study Assistant, PDF Learning & Quiz Practice',
    description: 'A connected place to learn from PDFs, practise with quizzes, explore research and turn ideas into practical plans.',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: 'Dia4AI | AI Study Assistant, PDF Learning & Quiz Practice',
    description: 'Learn from PDFs, practise with quizzes, explore research and plan projects with Dia4AI.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Dia4AI',
  url: SITE_URL,
  description: 'A connected learning and growth platform for PDF study, quiz practice, research and project planning.',
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Dia4AI',
  url: SITE_URL,
  inLanguage: 'en',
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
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
