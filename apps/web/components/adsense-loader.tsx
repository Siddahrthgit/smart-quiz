'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

/**
 * AdSense is intentionally limited to public editorial pages.
 * Do not load ads on Dia chat, login, account, dashboard, checkout,
 * workspace, or other private/transactional screens.
 *
 * Ad units still need to be created in AdSense and placed deliberately.
 */
const PUBLISHER_ID = 'ca-pub-7982762771578832';

export default function AdSenseLoader() {
  const pathname = usePathname();
  const isEditorialPage =
    pathname === '/insights' ||
    pathname.startsWith('/insights/');

  if (!isEditorialPage) return null;

  return (
    <Script
      id="google-adsense"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${PUBLISHER_ID}`}
    />
  );
}
