'use client';

import { useEffect, useState } from 'react';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

export default function PwaRegister() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isIos && !isStandalone) setShowIosHelp(true);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setShowIosHelp(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    if ('serviceWorker' in navigator) {
      const register = () => {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch((error) => {
          console.error('IIA service worker registration failed:', error);
        });
      };
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  if (!installEvent && !showIosHelp) return null;

  return (
    <aside
      aria-label="Install IIA"
      style={{
        position: 'fixed', zIndex: 1000, left: 16, right: 16, bottom: 16,
        maxWidth: 520, margin: '0 auto', padding: '12px 14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 12, border: '1px solid rgba(125,211,252,.35)', borderRadius: 16,
        background: '#101b2d', color: '#e5edf8', boxShadow: '0 12px 40px rgba(0,0,0,.35)',
        font: '14px/1.4 system-ui,sans-serif',
      }}
    >
      <span>{showIosHelp ? 'Install IIA: tap Share, then “Add to Home Screen”.' : 'Install IIA on this device for app-like access.'}</span>
      {installEvent && (
        <button onClick={install} style={{ border: 0, borderRadius: 10, padding: '9px 13px', background: '#38bdf8', color: '#07111f', fontWeight: 700, whiteSpace: 'nowrap' }}>
          Install
        </button>
      )}
      <button aria-label="Dismiss install message" onClick={() => { setShowIosHelp(false); setInstallEvent(null); }} style={{ border: 0, background: 'transparent', color: '#a8b6ca', fontSize: 20, lineHeight: 1 }}>
        ×
      </button>
    </aside>
  );
}
