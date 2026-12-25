import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Study Resources, Engineering Documents & Digital Services',
  description: 'Explore Dia4AI learning resources, exam practice materials, research support, engineering document services and digital project options. Confirm availability and scope before ordering.',
  alternates: { canonical: '/shop' },
  openGraph: {
    title: 'Learning Resources, Engineering Documents & Digital Services | Dia4AI',
    description: 'Explore learning, research, engineering and digital resources from Dia4AI.',
    url: 'https://dia4ai.com/shop',
    type: 'website',
  },
};

export default function ShopLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
