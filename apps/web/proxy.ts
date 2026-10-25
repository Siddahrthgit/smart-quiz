import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const hostname = (request.headers.get('host') || request.nextUrl.hostname).split(':')[0].toLowerCase();

  // The public information landing page is the root route on integratedia.duckdns.org.
  // The IIA app remains at /workspace on its own hostname.
  if (hostname === 'iia.duckdns.org' && request.nextUrl.pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/workspace';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
