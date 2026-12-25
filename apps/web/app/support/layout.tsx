import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Customer Support & Help',
  description: 'Get help with Dia4AI accounts, learning tools, projects, orders, payments and technical issues.',
  alternates: { canonical: '/support' },
};

export default function SupportLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
