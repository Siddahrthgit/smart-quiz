'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DiaLauncher() {
  const pathname = usePathname();
  const [destination, setDestination] = useState('/build');
  useEffect(() => {
    setDestination(window.sessionStorage.getItem('iia_token') ? '/app#ask-dia' : '/build');
  }, []);
  if (pathname === '/dia') return null;

  return (
    <>
      <Link className="dia-global-launcher" href={destination} aria-label="Open Dia assistant">
        <span className="dia-launcher-mark">D</span>
        <span className="dia-launcher-copy"><b>Ask Dia</b><small>One integrated AI</small></span>
        <span className="dia-launcher-spark" aria-hidden="true">✦</span>
      </Link>
      <style jsx global>{`
        .dia-global-launcher{position:fixed;z-index:80;right:22px;bottom:22px;display:flex;align-items:center;gap:9px;padding:9px 13px 9px 9px;border:1px solid #dbe4ff;border-radius:15px;background:#0f1b3d;color:#fff;text-decoration:none;box-shadow:0 12px 34px #0f1b3d35;transition:transform .18s,box-shadow .18s}
        .dia-global-launcher:hover{transform:translateY(-2px);box-shadow:0 16px 38px #0f1b3d45}
        .dia-launcher-mark{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;background:linear-gradient(135deg,#2056ff,#7b2cf5);font:700 21px Georgia,serif}
        .dia-launcher-copy{display:grid;gap:3px}.dia-launcher-copy b{font-size:11px}.dia-launcher-copy small{font-size:8px;color:#b9c9ef}.dia-launcher-spark{font-size:15px;color:#13d8ff;margin-left:2px}
        @media(max-width:520px){.dia-global-launcher{right:12px;bottom:12px;padding:8px}.dia-launcher-copy{display:none}.dia-launcher-spark{margin-left:0}}
        @media(prefers-reduced-motion:reduce){.dia-global-launcher{transition:none}}
      `}</style>
    </>
  );
}
