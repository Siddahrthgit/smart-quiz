import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy and Terms of Use',
  description:
    'Read the Dia4AI privacy policy, terms of use and service policies, including information about account data, AI-generated output and payments.',
  alternates: { canonical: '/legal' },
  robots: { index: true, follow: true },
};

export default function LegalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
