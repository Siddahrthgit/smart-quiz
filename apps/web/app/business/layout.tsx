import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Workflow Planning for Small Businesses',
  description: 'Explore practical AI workflow planning for small businesses: identify repetitive work, map existing tools, define data boundaries and plan a measurable pilot.',
  alternates: { canonical: '/business' },
  openGraph: {
    title: 'AI Workflow Planning for Small Businesses | Dia4AI',
    description: 'Plan practical AI workflows around real business problems, existing tools and measurable outcomes.',
    url: 'https://dia4ai.com/business',
    type: 'website',
  },
};

export default function BusinessLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
