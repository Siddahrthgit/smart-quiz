import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Meet Dia — Your AI Work Assistant | Dia4AI",
  description: "Use Dia to discuss projects, documents, research and available Dia4AI products. Responses and actions depend on connected capabilities and verified availability.",
  alternates: { canonical: "/dia" },
  openGraph: {
    type: 'website',
    title: "Meet Dia — Your AI Work Assistant | Dia4AI",
    description: "Use Dia to discuss projects, documents, research and available Dia4AI products. Responses and actions depend on connected capabilities and verified availability.",
    url: "https://dia4ai.com/dia",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
