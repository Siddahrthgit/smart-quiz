import type { Metadata } from 'next';
import HomePageClient from './HomePageClient';

export const metadata: Metadata = {
  title: 'Give Dia a command. Get work done.',
  description:
    'Tell Dia what you need to get done. Get help with research, writing, planning and digital work, with available capabilities and limitations made clear.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: '/',
    title: 'Give Dia a command. Get work done.',
    description:
      'One command starts the work. Dia helps research, plan and create with available capabilities and clear limitations.',
  },
  twitter: {
    card: 'summary',
    title: 'Give Dia a command. Get work done.',
    description:
      'Tell Dia what you need. Get practical help with research, writing, planning and digital work.',
  },
};

export default function HomePage() {
  return <HomePageClient />;
}
