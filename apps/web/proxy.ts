import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const hostname = (request.headers.get('host') || request.nextUrl.hostname).split(':')[0].toLowerCase();

  // On the iia.duckdns.org hostname the root route serves the IIA app at /workspace.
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
