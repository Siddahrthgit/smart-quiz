import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customer Support and Help',
  description:
    'Contact Dia4AI support about orders, delivery, payments, account privacy or technical issues. Find the information to include when requesting help.',
  alternates: { canonical: '/support' },
  openGraph: {
    title: 'Customer Support and Help | Dia4AI',
    description:
      'Get help with Dia4AI orders, delivery, payments, account privacy and technical issues.',
    url: '/support',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Customer Support and Help | Dia4AI',
    description:
      'Find support for Dia4AI orders, delivery, payments, privacy and technical issues.',
  },
};

export default function SupportLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
