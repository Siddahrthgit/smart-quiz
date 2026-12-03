import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Legal, Privacy & Usage Policies | Dia4AI",
  description: "Read Dia4AI terms, privacy information, payment and delivery conditions, and applicable refund policies before using services or purchasing products.",
  alternates: { canonical: "/legal" },
  openGraph: {
    type: 'website',
    title: "Legal, Privacy & Usage Policies | Dia4AI",
    description: "Read Dia4AI terms, privacy information, payment and delivery conditions, and applicable refund policies before using services or purchasing products.",
    url: "https://dia4ai.com/legal",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
