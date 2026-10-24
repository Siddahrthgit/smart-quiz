import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const host = (request.headers.get('host') || request.nextUrl.hostname).split(':')[0].toLowerCase();
  if (host === 'iia.duckdns.org' && request.nextUrl.pathname === '/') {
    const url = request.nextUrl.clone();
    url.pathname = '/workspace';
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
