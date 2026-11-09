'use client';

import { FormEvent, useEffect, useState } from 'react';

type Mode = 'review' | 'rewrite';
type Source = { id: string; originalName: string; pagesIndexed?: number; textCharacters?: number };
type Result = { answer?: string; message?: string; webSearch?: { sources?: { title: string; url: string }[] } };

const presets = {
  review: 'Review this source carefully. Summarize its purpose, then identify factual or logical issues, missing information, contradictions, risks, unclear sections, and prioritized improvements. Separate verified observations from assumptions. For drawings, focus on visible labels, dimensions, notes, coordination gaps, and items requiring a qualified engineer to verify. Do not invent dimensions or claim code compliance without the applicable standard and evidence.',
  rewrite: 'Rewrite the supplied material to improve clarity, grammar, structure, and professional quality while preserving the original meaning and all factual details. Do not invent facts, dimensions, citations, or commitments. After the rewritten version, briefly list important changes and flag any ambiguity that needs the user’s confirmation.',
};

export default function BusinessReviewPage() {
  const [token, setToken] = useState('');
  const [mode, setMode] = useState<Mode>('review');
  const [sourceType, setSourceType] = useState<'text' | 'link' | 'pdf'>('link');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [instructions, setInstructions] = useState('');
  const [document, setDocument] = useState<Source | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<{ title: string; url: string }[]>([]);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [accessActive, setAccessActive] = useState(false);
  const [accessExpiresAt, setAccessExpiresAt] = useState<string | null>(null);

  useEffect(() => {
    setToken(window.sessionStorage.getItem('iia_token') || '');
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    if (payment === 'completed') setCheckoutNotice('Khalti returned after payment verification. Confirm the active entitlement shown below.');
    else if (payment === 'pending') setCheckoutNotice('Khalti has not confirmed this payment yet. Access remains inactive until verification completes.');
    else if (payment === 'verification_unavailable') setCheckoutNotice('IIA could not verify the payment yet. Check payment status again; access has not been activated.');
    else if (payment) setCheckoutNotice('Khalti returned a payment status. Check the account access status below.');
    if (params.get('checkout') === 'success') setCheckoutNotice('Stripe returned from checkout. Stripe subscription access is not enabled until IIA confirms the subscription entitlement.');
    if (params.get('checkout') === 'cancelled') setCheckoutNotice('Checkout was cancelled. No subscription payment was completed through this checkout session.');
  }, []);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const refresh = async () => {
      try {
        const response = await fetch('/api/payments/entitlement', { headers: { authorization: `Bearer ${token}` } });
        const data = await response.json();
        if (!cancelled && response.ok) {
          setAccessActive(data.active === true);
          setAccessExpiresAt(typeof data.expiresAt === 'string' ? data.expiresAt : null);
        }
      } catch { /* status remains unverified until the API responds */ }
    };
    void refresh();
    return () => { cancelled = true; };
  }, [token]);

  async function startSubscription() {
    if (!token) { setCheckoutError('Sign in to IIA before starting a subscription.'); return; }
    setCheckoutBusy(true);
    setCheckoutError('');
    try {
      const response = await fetch('/api/business/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ productKey: 'iia_unlimited' }),
      });
      const payload = await response.json();
      if (!response.ok || typeof payload.url !== 'string') throw new Error(payload.message || 'Subscription checkout could not be started.');
      window.location.assign(payload.url);
    } catch (e) {
      setCheckoutError(e instanceof Error ? e.message : 'Subscription checkout failed.');
    } finally { setCheckoutBusy(false); }
  }

  async function startKhaltiPayment() {
    if (!token) { setCheckoutError('Sign in to IIA before paying with Khalti.'); return; }
    setCheckoutBusy(true);
    setCheckoutError('');
    try {
      const response = await fetch('/api/payments/khalti/initiate', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ planKey: 'iia_unlimited' }),
      });
      const payload = await response.json();
      if (!response.ok || typeof payload.payment_url !== 'string' || typeof payload.order_id !== 'string') {
        throw new Error(payload.message || 'Khalti checkout could not be started.');
      }
      window.sessionStorage.setItem('iia_khalti_order_id', payload.order_id);
      window.location.assign(payload.payment_url);
    } catch (e) {
      setCheckoutError(e instanceof Error ? e.message : 'Khalti checkout failed.');
    } finally { setCheckoutBusy(false); }
  }

  async function refreshKhaltiStatus() {
    if (!token) { setCheckoutError('Sign in to check payment status.'); return; }
    const orderId = window.sessionStorage.getItem('iia_khalti_order_id');
    if (!orderId) { setCheckoutError('No recent Khalti order was found in this browser session.'); return; }
    setCheckoutBusy(true);
    setCheckoutError('');
    try {
      const response = await fetch(`/api/payments/khalti/status/${encodeURIComponent(orderId)}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Could not verify the Khalti payment.');
      const entitlementResponse = await fetch('/api/payments/entitlement', { headers: { authorization: `Bearer ${token}` } });
      const entitlement = await entitlementResponse.json();
      if (entitlementResponse.ok) {
        setAccessActive(entitlement.active === true);
        setAccessExpiresAt(typeof entitlement.expiresAt === 'string' ? entitlement.expiresAt : null);
      }
      setCheckoutNotice(payload.status === 'completed'
        ? 'Khalti payment verified. Your 30-day access is active.'
        : `Khalti payment status: ${payload.status}. Access is not active unless payment is completed and verified.`);
    } catch (e) {
      setCheckoutError(e instanceof Error ? e.message : 'Payment status check failed.');
    } finally { setCheckoutBusy(false); }
  }

  async function uploadPdf(file?: File) {
    if (!file) return;
    setError('');
    setDocument(null);
    if (!token) { setError('Sign in to IIA first, then return here to upload private material.'); return; }
    if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf' && file.type !== 'application/octet-stream')) {
      setError('The current upload service accepts PDF files only. Word, PowerPoint, and image/drawing uploads need the next backend extension.');
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch('/api/uploads', { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'PDF upload failed.');
      setDocument(data as Source);
      setSourceType('pdf');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF upload failed.');
    } finally { setBusy(false); }
  }

  async function run(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setAnswer('');
    setSources([]);
    if (!token) { setError('Sign in to IIA before using private review and rewrite.'); return; }
    if (sourceType === 'link' && !url.trim()) { setError('Paste a website or YouTube link first.'); return; }
    if (sourceType === 'text' && !content.trim()) { setError('Paste the material you want IIA to work on.'); return; }
    if (sourceType === 'pdf' && !document?.id) { setError('Upload a PDF first.'); return; }
    const instruction = mode === 'review' ? presets.review : presets.rewrite;
    const material = sourceType === 'link'
      ? `Source URL: ${url.trim()}\nReview the actual linked page or video where accessible. If its full content or transcript is not accessible, clearly say so and do not pretend to have watched or read it.`
      : sourceType === 'text'
        ? `Source material:\n<source_material>\n${content.slice(0, 24000)}\n</source_material>`
        : `Use the uploaded PDF identified by the document ID. Ground findings in its content and cite page numbers when available.`;
    const message = [instruction, instructions.trim() ? `User’s specific requirements: ${instructions.trim()}` : '', material].filter(Boolean).join('\n\n');
    setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ message, ...(sourceType === 'pdf' && document ? { documentId: document.id } : {}), webSearch: sourceType === 'link', taskMode: true }),
      });
      const data = await response.json() as Result;
      if (!response.ok) throw new Error(data.message || 'IIA could not complete the request.');
      setAnswer(data.answer || 'IIA returned no review text.');
      setSources(data.webSearch?.sources || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed. Please retry.');
    } finally { setBusy(false); }
  }

  const panel: React.CSSProperties = { background: 'rgba(12,17,33,.92)', border: '1px solid rgba(168,180,255,.2)', borderRadius: 20, padding: 22 };
  const field: React.CSSProperties = { width: '100%', padding: 13, borderRadius: 12, border: '1px solid rgba(168,180,255,.3)', background: '#080d1c', color: '#f3f6ff', font: 'inherit', marginTop: 8 };
  const button: React.CSSProperties = { padding: '11px 16px', borderRadius: 12, border: '1px solid rgba(168,180,255,.3)', background: 'rgba(132,153,255,.12)', color: '#f3f6ff', fontWeight: 700, cursor: 'pointer' };

  return <main style={{ minHeight: '100vh', background: 'radial-gradient(circle at top right,rgba(79,99,255,.16),transparent 35%),#060816', color: '#f3f6ff', padding: '24px 16px 56px', fontFamily: 'Arial,Helvetica,sans-serif' }}>
    <div style={{ maxWidth: 980, margin: '0 auto' }}>
      <nav style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'center', marginBottom: 42 }}>
        <a href="/business" style={{ color: '#dfe7ff', textDecoration: 'none', fontWeight: 800 }}>← IIA BUSINESS</a>
        <a href="/" style={{ color: '#aebcff' }}>IIA workspace</a>
      </nav>
      <p style={{ color: '#a9b6ff', letterSpacing: '.16em', fontSize: 12, fontWeight: 700 }}>IIA BUSINESS WORKSPACE</p>
      <h1 style={{ fontSize: 'clamp(2rem,5vw,3.4rem)', letterSpacing: '-.045em', margin: '8px 0 12px' }}>Review it. Improve it. Make it clear.</h1>
      <p style={{ color: '#b9c3e4', lineHeight: 1.65, maxWidth: 760 }}>Review business content and rewrite drafts with a clear brief. Use evidence-led feedback, preserve source meaning, and flag anything that needs human verification.</p>
      <section aria-label="Review and Rewrite subscription price" style={{ margin: '24px 0', padding: 20, borderRadius: 18, border: '1px solid rgba(168,180,255,.28)', background: 'linear-gradient(120deg,rgba(117,104,255,.16),rgba(58,157,248,.08))', maxWidth: 520 }}>
        <p style={{ color: '#aebcff', fontSize: 12, fontWeight: 700, letterSpacing: '.12em', margin: '0 0 8px' }}>IIA BUSINESS REVIEW &amp; REWRITE</p>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}><strong style={{ fontSize: 34 }}>NPR 1,200</strong><span style={{ color: '#b9c3e4' }}>/ 30 days</span></div>
        <p style={{ color: '#b9c3e4', lineHeight: 1.6 }}>Thirty days of IIA multi-step work and the Review &amp; Rewrite workspace. Standard chat remains available as it is today. Paid access is subject to fair-use, safety, and provider-availability safeguards.</p>
        <button type="button" onClick={() => void startSubscription()} disabled={checkoutBusy} style={{ padding: '12px 16px', borderRadius: 12, border: 0, background: 'linear-gradient(135deg,#7568ff,#3a9df8)', color: '#fff', fontWeight: 700, cursor: checkoutBusy ? 'wait' : 'pointer', opacity: checkoutBusy ? .65 : 1 }}>{checkoutBusy ? 'Opening secure checkout…' : 'Subscribe with Stripe · NPR 1,200 / month'}</button>
        <button type="button" onClick={() => void startKhaltiPayment()} disabled={checkoutBusy} style={{ marginLeft: 8, padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(168,180,255,.35)', background: 'rgba(74,211,182,.12)', color: '#f3f6ff', fontWeight: 700, cursor: checkoutBusy ? 'wait' : 'pointer', opacity: checkoutBusy ? .65 : 1 }}>{checkoutBusy ? 'Connecting to Khalti…' : 'Pay once with Khalti · NPR 1,200 / 30 days'}</button>
        <p style={{ color: '#b9c3e4', fontSize: 12 }}>Khalti payments are one-time payments. Renew manually each 30-day period. Stripe remains the recurring monthly option.</p>
        {accessActive ? <p role="status" style={{ color: '#9adfcb' }}>IIA multi-step and Review &amp; Rewrite access active until {accessExpiresAt ? new Date(accessExpiresAt).toLocaleString() : 'the recorded expiry'}.</p> : <p role="status" style={{ color: '#ffd69b' }}>No active IIA entitlement is currently verified for this account.</p>}
        <button type="button" onClick={() => void refreshKhaltiStatus()} disabled={checkoutBusy || !token} style={{ ...button, marginTop: 6 }}>Check Khalti payment status</button>
        {checkoutError && <p role="alert" style={{ color: '#ff9cac' }}>{checkoutError}</p>}
        {checkoutNotice && <p role="status" style={{ color: '#ffd69b' }}>{checkoutNotice}</p>}
        <p style={{ color: '#9ca9ce', fontSize: 12, lineHeight: 1.5, marginBottom: 0 }}>Khalti activates 30 days only after server-side lookup confirms the exact NPR 1,200 payment. Stripe recurring access still requires a verified Stripe subscription webhook; this change does not claim to activate Stripe subscriptions.</p>
      </section>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', margin: '24px 0' }}>
        {(['review', 'rewrite'] as Mode[]).map(item => <button key={item} type="button" onClick={() => { setMode(item); setAnswer(''); }} aria-pressed={mode === item} style={{ ...button, background: mode === item ? 'linear-gradient(135deg,#7568ff,#3a9df8)' : 'rgba(255,255,255,.04)' }}>{item === 'review' ? 'Review mode' : 'Rewrite mode'}</button>)}
      </div>
      <form onSubmit={run} style={{ ...panel, display: 'grid', gap: 18 }}>
        <div>
          <strong>1. Choose your source</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {([{ id: 'link', label: 'Website / YouTube link' }, { id: 'text', label: 'Paste text' }, { id: 'pdf', label: 'Upload PDF' }] as const).map(item => <button key={item.id} type="button" onClick={() => setSourceType(item.id)} style={{ ...button, background: sourceType === item.id ? 'rgba(74,211,182,.13)' : 'rgba(255,255,255,.03)' }}>{item.label}</button>)}
          </div>
          {sourceType === 'link' && <label style={{ display: 'block', marginTop: 14 }}>Share a public URL<input style={field} type="url" placeholder="https://example.com or https://youtube.com/watch?v=…" value={url} onChange={e => setUrl(e.target.value)} /></label>}
          {sourceType === 'text' && <label style={{ display: 'block', marginTop: 14 }}>Paste your text or extracted content<textarea style={{ ...field, minHeight: 190, resize: 'vertical' }} maxLength={24000} value={content} onChange={e => setContent(e.target.value)} placeholder="Paste a report, proposal, presentation notes, email, specification, or draft…" /></label>}
          {sourceType === 'pdf' && <div style={{ marginTop: 14 }}><label>Upload a PDF document (up to 10 MB)<input style={{ ...field, padding: 10 }} type="file" accept=".pdf,application/pdf" onChange={e => void uploadPdf(e.target.files?.[0])} /></label>{document && <p style={{ color: '#9adfcb' }}>Attached: {document.originalName} {document.pagesIndexed ? `· ${document.pagesIndexed} pages indexed` : ''}</p>}</div>}
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 700 }}>2. What should IIA focus on? <span style={{ color: '#aeb7d3', fontWeight: 400 }}>(optional)</span><textarea style={{ ...field, minHeight: 90, resize: 'vertical' }} value={instructions} onChange={e => setInstructions(e.target.value)} maxLength={4000} placeholder={mode === 'review' ? 'e.g. Check inconsistencies, risks, missing requirements, tone, and practical recommendations.' : 'e.g. Rewrite for a client proposal, keep technical terminology, use concise professional English.'} /></label>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <button type="submit" disabled={busy} style={{ ...button, background: 'linear-gradient(135deg,#7568ff,#3a9df8)', opacity: busy ? .65 : 1 }}>{busy ? 'Working with IIA…' : mode === 'review' ? 'Review source' : 'Rewrite source'}</button>
          <span style={{ color: '#9ca9ce', fontSize: 13 }}>Sign-in required · source links are analyzed only to the extent accessible to IIA</span>
        </div>
        {!token && <p style={{ color: '#ffd69b', margin: 0 }}>You are not signed in on this browser session. <a href="/login" style={{ color: '#c7d0ff' }}>Sign in</a>, or create an account from the IIA home page.</p>}
        {error && <p role="alert" style={{ color: '#ff9cac', margin: 0 }}>{error}</p>}
      </form>
      <section style={{ ...panel, marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>{mode === 'review' ? 'Review results' : 'Rewritten version'}</h2>
        {answer ? <div style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.75 }}>{answer}</div> : <p style={{ color: '#9ca9ce' }}>Your results will appear here. Review mode prioritizes issues and recommendations; rewrite mode prioritizes a clean revised draft.</p>}
        {sources.length > 0 && <div style={{ marginTop: 20 }}><h3>Web sources returned by search</h3><ul>{sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" style={{ color: '#aebcff' }}>{s.title}</a></li>)}</ul></div>}
      </section>
      <aside style={{ ...panel, marginTop: 20, color: '#b9c3e4', lineHeight: 1.65 }}>
        <strong style={{ color: '#f3f6ff' }}>Current capability notes</strong>
        <ul>
          <li>PDF upload uses IIA’s existing authenticated, private document pipeline.</li>
          <li>Website and YouTube links use web search grounding; a complete video transcript or page may not be accessible. IIA must say when source access is incomplete.</li>
          <li>Word documents, PowerPoint files, and standalone drawing/image uploads are not yet accepted by the current upload API. This page does not pretend they were analyzed; backend format support is a separate required change.</li>
          <li>For structural, construction, legal, or safety-critical decisions, use the review as an aid, not a substitute for qualified professional approval.</li>
        </ul>
      </aside>
    </div>
  </main>;
}
