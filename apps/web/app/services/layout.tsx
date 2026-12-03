import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "AI Capabilities & Services | Dia4AI",
  description: "Review Dia4AI capabilities and service availability, including what is implemented, verified or planned. Check limitations before relying on a capability.",
  alternates: { canonical: "/services" },
  openGraph: {
    type: 'website',
    title: "AI Capabilities & Services | Dia4AI",
    description: "Review Dia4AI capabilities and service availability, including what is implemented, verified or planned. Check limitations before relying on a capability.",
    url: "https://dia4ai.com/services",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
