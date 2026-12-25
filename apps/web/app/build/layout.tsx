import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Project Planner | Turn an Idea into a Clear Plan',
  description: 'Describe your goal and use Dia4AI to organize project scope, requirements, options, risks and practical next steps before committing to work.',
  alternates: { canonical: '/build' },
  openGraph: {
    title: 'AI Project Planner | Dia4AI',
    description: 'Turn a project idea into a structured first-draft plan with scope, requirements and next steps.',
    url: 'https://dia4ai.com/build',
    type: 'website',
  },
};

export default function BuildLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
