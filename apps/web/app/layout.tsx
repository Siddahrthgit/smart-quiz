import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import DiaLauncher from '../components/DiaLauncher';

const GA_MEASUREMENT_ID = 'G-VDS9W3BRB7';
const ADSENSE_PUBLISHER_ID = 'ca-pub-7982762771578832';

export const metadata: Metadata = {
  title: 'Dia4AI — One AI. Every Possibility.',
  description: 'An affordable AI ecosystem: shop ready-made AI products, work with Dia as your everyday assistant, and customize workflows and create solutions around your needs.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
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
