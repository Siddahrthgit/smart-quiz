import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Customer Support & Help | Dia4AI",
  description: "Get help with Dia4AI orders, delivery, payments, subscriptions, account access and technical issues.",
  alternates: { canonical: "/support" },
  openGraph: {
    type: 'website',
    title: "Customer Support & Help | Dia4AI",
    description: "Get help with Dia4AI orders, delivery, payments, subscriptions, account access and technical issues.",
    url: "https://dia4ai.com/support",
    siteName: 'Dia4AI',
  },
  robots: { index: true, follow: true },
};

export default function PublicRouteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
