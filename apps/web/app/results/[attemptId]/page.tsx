'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type SavedAttempt = {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  createdAt: string;
};

type QuizSummary = { id: string; title: string; description: string };

export default function ResultPage() {
  const params = useParams<{ attemptId: string }>();
  const [attempt, setAttempt] = useState<SavedAttempt | null>(null);
  const [quiz, setQuiz] = useState<QuizSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadResult() {
      const token = window.sessionStorage.getItem('iia_token') || '';
      if (!token) {
        if (active) {
          setError('Sign in with the account used to take this quiz to view your saved result.');
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch('/api/results/' + encodeURIComponent(params.attemptId), {
          headers: { authorization: 'Bearer ' + token },
          cache: 'no-store',
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload?.id || !payload?.quizId) {
          throw new Error(payload?.message || 'This saved result could not be found.');
        }

        let quizSummary: QuizSummary | null = null;
        const quizResponse = await fetch('/api/quiz/' + encodeURIComponent(payload.quizId), {
          headers: { authorization: 'Bearer ' + token },
          cache: 'no-store',
        });
        if (quizResponse.ok) {
          const quizPayload = await quizResponse.json().catch(() => ({}));
          if (quizPayload?.id && typeof quizPayload.title === 'string') {
            quizSummary = {
              id: quizPayload.id,
              title: quizPayload.title,
              description: typeof quizPayload.description === 'string' ? quizPayload.description : '',
            };
          }
        }

        if (active) {
          setAttempt(payload as SavedAttempt);
          setQuiz(quizSummary);
        }
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : 'Could not load this saved result.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadResult();
    return () => { active = false; };
  }, [params.attemptId]);

  const dateLabel = attempt?.createdAt
    ? new Date(attempt.createdAt).toLocaleString()
    : 'Date unavailable';

  return (
    <main style={{ minHeight: '100vh', background: '#f5f7fb', color: '#172033', padding: '32px 18px 64px', fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <Link href="/learn" style={{ color: '#2056ff', textDecoration: 'none', fontWeight: 700 }}>← Back to Learn Space</Link>
        <header style={{ padding: '42px 0 24px' }}>
          <p style={{ color: '#2056ff', fontSize: 12, fontWeight: 800, letterSpacing: '.14em' }}>LEARNING · SAVED RESULT</p>
          <h1 style={{ fontSize: 'clamp(34px,7vw,52px)', letterSpacing: '-.04em', margin: '10px 0' }}>Your quiz result</h1>
          <p style={{ color: '#64748b', lineHeight: 1.6 }}>This result is retrieved from your authenticated learning record.</p>
        </header>

        {loading ? <section style={{ background: '#fff', border: '1px solid #dce3ee', borderRadius: 16, padding: 22 }}>Loading your saved result…</section> : null}

        {!loading && error ? (
          <section role="alert" style={{ background: '#fff', border: '1px solid #fecaca', borderRadius: 16, padding: 22 }}>
            <h2 style={{ marginTop: 0 }}>Result unavailable</h2>
            <p style={{ color: '#64748b', lineHeight: 1.6 }}>{error}</p>
            <Link href="/login" style={{ color: '#2056ff', fontWeight: 700 }}>Sign in</Link>
          </section>
        ) : null}

        {!loading && attempt ? (
          <section style={{ background: '#fff', border: '1px solid #dce3ee', borderRadius: 18, padding: 24 }}>
            <p style={{ color: '#64748b', fontSize: 13, marginTop: 0 }}>{dateLabel}</p>
            <h2 style={{ fontSize: 23, margin: '8px 0' }}>{quiz?.title || 'Completed quiz'}</h2>
            {quiz?.description ? <p style={{ color: '#64748b', lineHeight: 1.6 }}>{quiz.description}</p> : null}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 12, margin: '24px 0' }}>
              <div style={{ background: '#f1f5ff', borderRadius: 12, padding: 16 }}>
                <span style={{ color: '#64748b', fontSize: 12 }}>Score</span>
                <strong style={{ display: 'block', fontSize: 28, marginTop: 5 }}>{attempt.score}/{attempt.totalQuestions}</strong>
              </div>
              <div style={{ background: '#f1f5ff', borderRadius: 12, padding: 16 }}>
                <span style={{ color: '#64748b', fontSize: 12 }}>Percentage</span>
                <strong style={{ display: 'block', fontSize: 28, marginTop: 5 }}>{attempt.percentage}%</strong>
              </div>
              <div style={{ background: '#f1f5ff', borderRadius: 12, padding: 16 }}>
                <span style={{ color: '#64748b', fontSize: 12 }}>Outcome</span>
                <strong style={{ display: 'block', fontSize: 22, marginTop: 8, color: attempt.passed ? '#15803d' : '#b45309' }}>{attempt.passed ? 'Passed' : 'Keep practising'}</strong>
              </div>
            </div>
            <div style={{ height: 10, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
              <div style={{ width: Math.max(0, Math.min(100, attempt.percentage)) + '%', height: '100%', background: '#2056ff', borderRadius: 999 }} />
            </div>
            <p style={{ color: '#64748b', fontSize: 12, lineHeight: 1.6 }}>This summary reflects the score saved when you submitted the quiz. Detailed answer-by-answer history is not stored in the current result record.</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
              <Link href="/workspace" style={{ background: '#2056ff', color: '#fff', borderRadius: 9, padding: '12px 16px', textDecoration: 'none', fontWeight: 700 }}>Create another quiz</Link>
              <Link href="/dashboard" style={{ color: '#2056ff', padding: '12px 4px', textDecoration: 'none', fontWeight: 700 }}>Study dashboard</Link>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
