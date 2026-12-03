import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "AI Workflow & Business Solutions | Dia4AI",
  description: "Explore business workflow reviews, practical automation planning and scoped digital solutions. Confirm requirements and pricing before committing.",
  alternates: { canonical: "/business" },
  openGraph: {
    type: 'website',
    title: "AI Workflow & Business Solutions | Dia4AI",
    description: "Explore business workflow reviews, practical automation planning and scoped digital solutions. Confirm requirements and pricing before committing.",
    url: "https://dia4ai.com/business",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
