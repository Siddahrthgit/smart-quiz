import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Study Assistant, PDF Learning & Quiz Practice',
  description: 'Use Dia4AI as an AI study assistant to learn from PDF study materials, ask questions, create quiz practice and review your learning progress.',
  alternates: { canonical: '/learn' },
  openGraph: {
    title: 'AI Study Assistant, PDF Learning & Quiz Practice | Dia4AI',
    description: 'Learn from PDF study materials, ask questions with Dia and practise with quizzes in one connected learning space.',
    url: 'https://dia4ai.com/learn',
    type: 'website',
  },
};

export default function LearnLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
