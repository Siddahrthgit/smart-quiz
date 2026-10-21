'use client';

import { useEffect, useState } from 'react';

type Quiz = { id: string; title: string; description: string; questions: Array<{ id: string; text: string; options: string[] }> };

export default function QuizPage({ params }: { params: { id: string } }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{score:number;totalQuestions:number;percentage:number;passed:boolean}|null>(null);

  useEffect(() => {
    const saved = window.sessionStorage.getItem('iia_token') || '';
    setToken(saved);
    if (!saved) { setError('Please sign in on the IIA home page to take this exam.'); setLoading(false); return; }
    fetch('/api/quiz/' + encodeURIComponent(params.id), { headers: { authorization: 'Bearer ' + saved } })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Could not load this exam.');
        setQuiz(data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load this exam.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  async function submit() {
    if (!quiz || !token || submitting) return;
    setSubmitting(true); setError('');
    try {
      const response = await fetch('/api/quiz/' + encodeURIComponent(quiz.id) + '/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
        body: JSON.stringify({ answers: quiz.questions.map((_, index) => answers[index] ?? -1) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Could not submit this exam.');
      setResult(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not submit this exam.'); }
    finally { setSubmitting(false); }
  }

  if (loading) return <main style={{padding:24,fontFamily:'Arial,sans-serif'}}>Loading your exam…</main>;
  if (!quiz) return <main style={{padding:24,fontFamily:'Arial,sans-serif'}}><h1>Exam unavailable</h1><p role="alert">{error}</p><a href="/">Return to IIA</a></main>;
  return <main style={{maxWidth:850,margin:'0 auto',padding:24,fontFamily:'Arial,sans-serif',color:'#172033'}}>
    <a href="/">← IIA home</a><h1 style={{fontSize:28,marginTop:20}}>{quiz.title}</h1><p>{quiz.description}</p>
    {result ? <section aria-live="polite" style={{padding:20,border:'1px solid #d1d5db',borderRadius:12,marginTop:24}}><h2>Exam result</h2><p style={{fontSize:22}}>{result.score} / {result.totalQuestions} ({result.percentage}%)</p><p>{result.passed ? 'Passed' : 'Keep practising and try again.'}</p><button onClick={()=>window.location.href='/'}>Back to IIA</button></section> :
      <><p>{Object.keys(answers).length} of {quiz.questions.length} answered</p>
      {quiz.questions.map((q,index)=><section key={q.id} style={{margin:'24px 0',padding:18,border:'1px solid #e5e7eb',borderRadius:12}}><h2 style={{fontSize:18}}>Question {index+1}. {q.text}</h2><div style={{display:'grid',gap:10,marginTop:14}}>{q.options.map((option,optionIndex)=><button key={optionIndex} type="button" onClick={()=>setAnswers(prev=>({...prev,[index]:optionIndex}))} style={{textAlign:'left',padding:12,borderRadius:8,border:answers[index]===optionIndex?'2px solid #4f46e5':'1px solid #d1d5db',background:answers[index]===optionIndex?'#eef2ff':'white',color:'#172033'}}>{String.fromCharCode(65+optionIndex)}. {option}</button>)}</div></section>)}
      {error&&<p role="alert" style={{color:'#b91c1c'}}>{error}</p>}<button disabled={submitting||Object.keys(answers).length!==quiz.questions.length} onClick={submit} style={{padding:'12px 18px',background:'#4f46e5',color:'white',border:0,borderRadius:8,opacity:submitting?0.6:1}}>{submitting?'Submitting…':'Submit exam'}</button></>}
  </main>;
}
