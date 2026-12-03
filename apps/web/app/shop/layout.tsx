import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "AI Apps & Digital Products | Dia4AI",
  description: "Explore ready-to-use AI apps and digital products for engineering, business, education, research, software and creative work. Review published products, samples, terms and prices before ordering.",
  alternates: { canonical: "/shop" },
  openGraph: {
    type: 'website',
    title: "AI Apps & Digital Products | Dia4AI",
    description: "Explore ready-to-use AI apps and digital products for engineering, business, education, research, software and creative work. Review published products, samples, terms and prices before ordering.",
    url: "https://dia4ai.com/shop",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
