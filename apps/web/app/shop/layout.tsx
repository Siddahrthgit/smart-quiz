import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Resources and Custom Digital Services',
  description:
    'Explore Dia4AI resources and request scoped support for study materials, research documents, engineering documentation and digital development. Confirm availability, deliverables and pricing before ordering.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'AI Resources and Custom Digital Services | Dia4AI',
    description:
      'Explore available resources and scoped digital services. Confirm the exact deliverables, availability and price before ordering.',
    url: '/shop',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'AI Resources and Custom Digital Services | Dia4AI',
    description:
      'Explore resources and custom services from Dia4AI. Confirm availability and scope before ordering.',
  },
};

export default function ShopLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
