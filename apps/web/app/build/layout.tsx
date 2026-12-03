import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Plan a Custom App or Project | Dia4AI",
  description: "Describe your goal and work with Dia to clarify requirements, scope, deliverables, testing, timeline and a transparent estimate before payment.",
  alternates: { canonical: "/build" },
  openGraph: {
    type: 'website',
    title: "Plan a Custom App or Project | Dia4AI",
    description: "Describe your goal and work with Dia to clarify requirements, scope, deliverables, testing, timeline and a transparent estimate before payment.",
    url: "https://dia4ai.com/build",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
