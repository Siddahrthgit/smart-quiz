'use client';

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Quiz = {
  id: string;
  title: string;
  description?: string;
  questionCount?: number;
  createdAt?: string;
};

type Attempt = {
  id: string;
  quizId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  createdAt: string;
};

const panel: React.CSSProperties = {
  border: "1px solid #dbe2ea",
  borderRadius: 14,
  padding: 18,
  background: "#fff",
};
const muted: React.CSSProperties = { color: "#526071" };

export default function DashboardPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      const token = window.sessionStorage.getItem("iia_token") || "";
      if (!token) {
        if (active) {
          setSignedIn(false);
          setLoading(false);
        }
        return;
      }
      try {
        const headers = { authorization: `Bearer ${token}` };
        const [quizResponse, attemptResponse] = await Promise.all([
          fetch("/api/quiz", { cache: "no-store", headers }),
          fetch("/api/results", { cache: "no-store", headers }),
        ]);
        const [quizPayload, attemptPayload] = await Promise.all([
          quizResponse.json().catch(() => ({})),
          attemptResponse.json().catch(() => ({})),
        ]);
        if (!quizResponse.ok) {
          throw new Error(quizPayload?.message || "Could not load your quizzes.");
        }
        if (!attemptResponse.ok) {
          throw new Error(attemptPayload?.message || "Could not load your study history.");
        }
        const quizItems = Array.isArray(quizPayload)
          ? quizPayload
          : Array.isArray(quizPayload?.quizzes) ? quizPayload.quizzes : [];
        const attemptItems = Array.isArray(attemptPayload) ? attemptPayload : [];
        if (active) {
          setQuizzes(quizItems.filter((item: unknown): item is Quiz =>
            Boolean(item) && typeof item === "object" &&
            typeof (item as Quiz).id === "string" &&
            typeof (item as Quiz).title === "string"
          ));
          setAttempts(attemptItems.filter((item: unknown): item is Attempt =>
            Boolean(item) && typeof item === "object" &&
            typeof (item as Attempt).id === "string" &&
            typeof (item as Attempt).quizId === "string" &&
            Number.isFinite((item as Attempt).percentage) &&
            Number.isFinite((item as Attempt).score) &&
            Number.isFinite((item as Attempt).totalQuestions)
          ).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)));
          setSignedIn(true);
          setError("");
        }
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : "Could not load your study dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadDashboard();
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => {
    const total = attempts.length;
    const average = total
      ? Math.round(attempts.reduce((sum, item) => sum + item.percentage, 0) / total)
      : 0;
    const best = total ? Math.max(...attempts.map((item) => item.percentage)) : 0;
    const passed = attempts.filter((item) => item.passed).length;
    return { total, average, best, passed };
  }, [attempts]);

  const quizTitles = useMemo(
    () => new Map(quizzes.map((quiz) => [quiz.id, quiz.title])),
    [quizzes],
  );

  return (
    <main style={{ fontFamily: "Arial, sans-serif", padding: 24, maxWidth: 1040, margin: "0 auto", color: "#172033", background: "#f7f9fc", minHeight: "100vh" }}>
      <p><Link href="/">← Back to IIA</Link></p>
      <header style={{ margin: "24px 0" }}>
        <p style={{ ...muted, fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>IIA LEARN SPACE</p>
        <h1 style={{ marginBottom: 8 }}>Your study dashboard</h1>
        <p style={muted}>Track your practice, review recent results, and continue learning from your PDFs.</p>
      </header>

      {!loading && !signedIn ? (
        <section style={panel}>
          <h2>Sign in to view your progress</h2>
          <p style={muted}>Your quiz history and personal study data are available after signing in.</p>
          <Link href="/login">Sign in</Link>
          {" · "}
          <Link href="/signup">Create an account</Link>
        </section>
      ) : null}

      {loading ? <p role="status">Loading your study dashboard…</p> : null}
      {error ? <p role="alert" style={{ color: "#b91c1c" }}>{error}</p> : null}

      {signedIn && !loading && !error ? (
        <>
          <section aria-label="Study statistics" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, margin: "20px 0" }}>
            {[
              ["Quizzes taken", String(stats.total)],
              ["Average score", `${stats.average}%`],
              ["Best score", `${stats.best}%`],
              ["Passed attempts", String(stats.passed)],
            ].map(([label, value]) => (
              <article key={label} style={panel}>
                <p style={{ ...muted, margin: 0, fontSize: 13 }}>{label}</p>
                <strong style={{ display: "block", fontSize: 28, marginTop: 8 }}>{value}</strong>
              </article>
            ))}
          </section>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "20px 0" }}>
            <Link href="/" style={{ display: "inline-block", padding: "10px 14px", borderRadius: 8, background: "#172033", color: "#fff", textDecoration: "none" }}>
              Upload PDF / generate quiz
            </Link>
          </div>

          <section aria-labelledby="recent-results-heading" style={{ marginTop: 28 }}>
            <h2 id="recent-results-heading">Recent quiz results</h2>
            {attempts.length === 0 ? (
              <p style={muted}>No quiz attempts yet. Generate a quiz from a PDF and complete it to start tracking your progress.</p>
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                {attempts.slice(0, 10).map((attempt) => (
                  <article key={attempt.id} style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                    <div>
                      <strong>{quizTitles.get(attempt.quizId) || "Study quiz"}</strong>
                      <p style={{ ...muted, margin: "6px 0 0", fontSize: 13 }}>
                        {attempt.score}/{attempt.totalQuestions} correct
                        {attempt.createdAt && Number.isFinite(Date.parse(attempt.createdAt))
                          ? ` · ${new Date(attempt.createdAt).toLocaleString()}`
                          : ""}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <strong style={{ fontSize: 22 }}>{attempt.percentage}%</strong>
                      <p style={{ margin: "4px 0 0", color: attempt.passed ? "#15803d" : "#b45309", fontSize: 13 }}>
                        {attempt.passed ? "Passed" : "Keep practising"}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section aria-labelledby="available-quizzes-heading" style={{ marginTop: 32 }}>
            <h2 id="available-quizzes-heading">Your available quizzes</h2>
            {quizzes.length === 0 ? <p style={muted}>No quizzes found yet. Upload a PDF to generate your first quiz.</p> : null}
            <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
              {quizzes.map((quiz) => (
                <article key={quiz.id} style={panel}>
                  <h3 style={{ margin: "0 0 8px" }}>{quiz.title}</h3>
                  <p style={{ ...muted, margin: "0 0 12px" }}>{quiz.description || "Practice quiz"}</p>
                  <p style={{ ...muted, fontSize: 14 }}>{quiz.questionCount ?? 0} questions{quiz.createdAt && Number.isFinite(Date.parse(quiz.createdAt)) ? ` · Created ${new Date(quiz.createdAt).toLocaleDateString()}` : ""}</p>
                  <Link href={`/quiz/${encodeURIComponent(quiz.id)}`}>Open quiz →</Link>
                </article>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </main>
  );
}
