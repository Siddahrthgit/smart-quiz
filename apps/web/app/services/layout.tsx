import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Service Capabilities',
  description: 'This Dia4AI workspace page is not currently a public search landing page.',
  robots: { index: false, follow: true },
};

export default function RouteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
