'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type User = { id: string; name?: string; email?: string };
type Message = { id: number; role: 'dia' | 'you'; text: string; sources?: { title: string; url: string }[]; mode?: 'plan' };

const starters = [
  { icon: '⌁', title: 'Plan a project', prompt: 'Help me turn this project idea into a practical plan with milestones, risks and next steps.' },
  { icon: '▤', title: 'Create a document', prompt: 'Help me draft a professional document. Ask only for the details you need.' },
  { icon: '⌕', title: 'Research a topic', prompt: 'Research this topic, distinguish verified facts from uncertainty, and give me useful sources.' },
  { icon: '▦', title: 'Engineering work', prompt: 'I have a civil engineering task. Help me define the inputs and prepare the work carefully.' },
];

const links = [
  ['✦', 'Dia workspace', '/dia'],
  ['▧', 'My projects', '/business/workspace'],
  ['↥', 'Files & documents', '/workspace'],
  ['◷', 'Study history', '/dashboard'],
  ['◇', 'AI Shop', '/shop'],
];

export default function DiaWorkspacePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'dia', text: 'Hello. I’m Dia. Tell me what you need to get done. I’ll start with your goal, work with the capabilities that are available, and explain clearly if I need more information or a human decision.' },
  ]);
  const [busy, setBusy] = useState(false);
  const [planMode, setPlanMode] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const nextId = useRef(2);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prompt = params.get('prompt');
    if (prompt) setDraft(prompt);
  }, []);

  useEffect(() => {
    let active = true;
    async function restore() {
      const token = window.sessionStorage.getItem('iia_token') || '';
      if (!token) { if (active) setAuthChecked(true); return; }
      try {
        const response = await fetch('/api/auth/me', { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.user?.id) throw new Error('Session expired');
        if (active) setUser({ id: data.user.id, name: data.user.name || '', email: data.user.email || '' });
      } catch {
        window.sessionStorage.removeItem('iia_token');
        window.sessionStorage.removeItem('iia_user');
      } finally { if (active) setAuthChecked(true); }
    }
    void restore();
    return () => { active = false; };
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, busy]);

  async function send(event?: FormEvent<HTMLFormElement>, preset?: string) {
    event?.preventDefault();
    const message = (preset ?? draft).trim();
    if (!message || busy) return;
    setMessages((items) => [...items, { id: nextId.current++, role: 'you', text: message }]);
    setDraft('');
    setError('');
    setBusy(true);
    try {
      const response = await fetch(planMode ? '/api/dia/plan' : '/api/dia', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(planMode ? { task: message } : { message }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.message === 'string' ? data.message : 'Dia could not complete this request.');
      const sources = Array.isArray(data.sources) ? data.sources.filter((item: unknown) =>
        !!item && typeof item === 'object' &&
        typeof (item as { title?: unknown }).title === 'string' &&
        typeof (item as { url?: unknown }).url === 'string' &&
        /^https?:\/\//i.test((item as { url: string }).url)
      ) : [];
      setMessages((items) => [...items, {
        id: nextId.current++, role: 'dia',
        text: typeof (planMode ? data.plan : data.reply) === 'string' && (planMode ? data.plan : data.reply).trim()
          ? (planMode ? data.plan : data.reply)
          : 'Dia returned an empty response.',
        sources,
        ...(planMode ? { mode: 'plan' as const } : {}),
      }]);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Dia could not connect. Please try again.');
    } finally { setBusy(false); }
  }

  if (!authChecked) return <main className="dia-loading">Opening your Dia workspace…</main>;
  if (!user) return (
    <main className="dia-gate">
      <section className="dia-gate-card">
        <a className="dia-brand" href="/"> <span className="dia-mark">d</span><span><b>Dia4AI</b><small>Integrated Intelligence Agent</small></span></a>
        <div className="dia-kicker">YOUR PERSONAL AI WORKSPACE</div>
        <h1>Sign in to open Dia.</h1>
        <p>Your Dia workspace is part of your IIA account. Sign in or create an account to continue to your workspace.</p>
        <a className="dia-primary" href="/login">Sign in or create account <span>→</span></a>
        <a className="dia-back" href="/">Back to Dia4AI home</a>
      </section>
      <DiaStyles />
    </main>
  );

  const displayName = user.name?.trim() || user.email?.split('@')[0] || 'there';
  return (
    <main className="dia-shell">
      <aside className="dia-sidebar">
        <a className="dia-brand" href="/"><span className="dia-mark">d</span><span><b>Dia4AI</b><small>Integrated Intelligence Agent</small></span></a>
        <a className="dia-new-chat" href="/dia">＋ <span>New conversation</span></a>
        <div className="dia-side-label">WORKSPACE</div>
        <nav aria-label="Workspace navigation">
          {links.map(([icon, label, href]) => <a key={label} href={href} className={label === 'Dia workspace' ? 'active' : ''}><span>{icon}</span>{label}{label === 'Dia workspace' ? <i>●</i> : null}</a>)}
        </nav>
        <div className="dia-sidebar-bottom">
          <div className="dia-account"><span>{displayName.slice(0, 1).toUpperCase()}</span><div><b>{displayName}</b><small>{user.email || 'Signed in'}</small></div></div>
          <a href="/app">Account dashboard ↗</a>
        </div>
      </aside>

      <section className="dia-main">
        <header className="dia-topbar">
          <div><span className="dia-kicker">DIA WORKSPACE</span><h1>Work with Dia</h1></div>
          <div className="dia-top-actions"><span className="dia-status"><i/> Assistant available</span><a href="/app">Dashboard ↗</a></div>
        </header>

        <div className="dia-work-area">
          <div className="dia-welcome">
            <div className="dia-avatar-large">d<span>✦</span></div>
            <div className="dia-kicker">YOUR AI WORK PARTNER</div>
            <h2>Good to see you, {displayName.split(' ')[0]}.</h2>
            <p>Start with the outcome you want. You don’t need to select a tool or know which capability to use.</p>
          </div>

          <div className="dia-starters" aria-label="Suggested tasks">
            {starters.map((item) => <button key={item.title} type="button" onClick={() => { setPlanMode(item.title === 'Plan a project'); setDraft(item.prompt); }}><span>{item.icon}</span><b>{item.title}</b><i>↗</i></button>)}
          </div>

          <section className="dia-conversation" aria-label="Conversation with Dia">
            <div className="dia-conversation-head"><div><span className="dia-avatar-small">d</span><div><b>Dia</b><small>Tell me what you need</small></div></div><a href="/workspace">Attach a PDF in Study Workspace ↗</a></div>
            <div className="dia-messages" aria-live="polite">
              {messages.map((message) => <article key={message.id} className={`dia-message dia-message-${message.role}`}>
                <span className="dia-message-avatar">{message.role === 'dia' ? 'd' : displayName.slice(0, 1).toUpperCase()}</span>
                <div className="dia-message-body"><b>{message.role === 'dia' ? 'Dia' : 'You'}{message.mode === 'plan' ? <span className="dia-message-mode">PLAN · NOT EXECUTED</span> : null}</b><p>{message.text}</p>
                  {message.sources?.length ? <div className="dia-sources"><b>Sources</b>{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div> : null}
                </div>
              </article>)}
              {busy ? <article className="dia-message dia-message-dia"><span className="dia-message-avatar">d</span><div className="dia-message-body"><b>Dia</b><p className="dia-thinking">Working on your request…</p></div></article> : null}
              <div ref={bottomRef}/>
            </div>
            {error ? <p className="dia-error" role="alert">{error}</p> : null}
            <form className="dia-composer" onSubmit={(event) => void send(event)}>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Tell Dia what you need to get done…" rows={3} maxLength={8000} aria-label="Message Dia" onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send(undefined); } }} />
              <div className="dia-composer-bottom"><div className="dia-composer-hints"><button type="button" className={`dia-mode-toggle${planMode ? ' active' : ''}`} onClick={() => setPlanMode((value) => !value)} aria-pressed={planMode}>{planMode ? 'Planning mode on' : 'Plan a task'}</button><span>Enter to send · Shift + Enter for a new line</span></div><button type="submit" disabled={!draft.trim() || busy}>{busy ? 'Working…' : planMode ? 'Create plan ↑' : 'Send to Dia ↑'}</button></div>
            </form>
            <p className="dia-disclaimer">Dia uses the capabilities currently connected to IIA. Review important outputs, especially engineering and other high-impact work, before relying on them.</p>
          </section>

          <div className="dia-capability-note"><span>✦</span><p><b>One front door, multiple kinds of work.</b> Dia can answer questions and help with supported tasks. File uploads, saved project history, and specialized workflows open in their connected workspaces.</p></div>
        </div>
      </section>
      <DiaStyles />
    </main>
  );
}

function DiaStyles() {
  return <style jsx global>{`
    *{box-sizing:border-box}body{margin:0;background:#0b0a08;color:#f1ece4;font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif}
    .dia-shell{min-height:100vh;display:flex;background:#0b0a08;color:#f1ece4}.dia-sidebar{width:258px;flex:0 0 258px;min-height:100vh;position:sticky;top:0;height:100vh;padding:25px 17px 18px;border-right:1px solid #29251f;background:#100e0b;display:flex;flex-direction:column}
    .dia-brand{display:flex;align-items:center;gap:11px;padding:2px 7px 28px;color:#f1ece4;text-decoration:none}.dia-brand>span:last-child{display:grid;gap:3px}.dia-brand b{font-size:15px;letter-spacing:-.03em}.dia-brand small{font-size:10px;color:#928a7e}.dia-mark{width:39px;height:39px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(145deg,#dfcfb4,#a38a64);color:#17130e;font:700 25px Georgia,serif}
    .dia-new-chat{display:flex;align-items:center;gap:10px;padding:12px 13px;margin:0 0 27px;border:1px solid #51432f;border-radius:11px;color:#dfcfb4;text-decoration:none;font-size:13px;font-weight:650;background:#211b13}.dia-side-label,.dia-kicker{font-size:10px;font-weight:800;letter-spacing:.16em;color:#c7b18c}.dia-side-label{padding:0 11px 10px}.dia-sidebar nav{display:grid;gap:5px}.dia-sidebar nav a{display:flex;align-items:center;gap:12px;padding:11px;border-radius:9px;color:#a9a196;text-decoration:none;font-size:12px}.dia-sidebar nav a>span{width:18px;text-align:center;font-size:16px}.dia-sidebar nav a.active{background:#292116;color:#e0c9a3}.dia-sidebar nav a i{margin-left:auto;font-size:7px;color:#d2b98f}.dia-sidebar-bottom{margin-top:auto;padding-top:17px;border-top:1px solid #29251f}.dia-account{display:flex;align-items:center;gap:10px;padding:8px}.dia-account>span{width:34px;height:34px;border-radius:11px;background:#2d251a;color:#dfcba9;display:grid;place-items:center;font-weight:800}.dia-account div{display:grid;gap:3px;min-width:0}.dia-account b{font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dia-account small{font-size:10px;color:#928a7e;overflow:hidden;text-overflow:ellipsis}.dia-sidebar-bottom>a{display:block;padding:10px;color:#a9a196;text-decoration:none;font-size:11px}
    .dia-main{flex:1;min-width:0}.dia-topbar{height:82px;padding:0 34px;border-bottom:1px solid #29251f;display:flex;align-items:center;justify-content:space-between;gap:16px}.dia-topbar h1{font:400 21px Georgia,serif;margin:5px 0 0}.dia-top-actions{display:flex;align-items:center;gap:18px}.dia-top-actions>a{font-size:11px;color:#d6c2a0;text-decoration:none}.dia-status{display:flex;align-items:center;gap:7px;font-size:11px;color:#a9a196}.dia-status i{width:7px;height:7px;border-radius:50%;background:#91aa7d;box-shadow:0 0 10px #91aa7d66}
    .dia-work-area{max-width:900px;margin:0 auto;padding:42px 28px 60px}.dia-welcome{text-align:center}.dia-avatar-large{position:relative;width:56px;height:56px;margin:0 auto 18px;border-radius:19px;display:grid;place-items:center;background:linear-gradient(145deg,#dfcfb4,#a38a64);color:#17130e;font:700 32px Georgia,serif;box-shadow:0 12px 35px #b89b6930}.dia-avatar-large span{position:absolute;right:-6px;top:-6px;font:12px sans-serif;color:#d9c5a2}.dia-welcome h2{font:400 clamp(27px,4vw,38px) Georgia,serif;letter-spacing:-.04em;margin:12px 0}.dia-welcome>p{margin:0 auto;max-width:520px;color:#a9a196;font-size:13px;line-height:1.7}
    .dia-starters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:29px 0 24px}.dia-starters button{min-width:0;display:flex;align-items:center;gap:9px;padding:13px 11px;border:1px solid #302a21;border-radius:12px;background:#14110e;color:#ddd3c4;text-align:left;cursor:pointer}.dia-starters button>span{font-size:17px;color:#d3bc95}.dia-starters button b{font-size:10px;font-weight:650;flex:1}.dia-starters button i{font-style:normal;color:#a28c68;font-size:11px}
    .dia-conversation{border:1px solid #302a21;border-radius:17px;background:linear-gradient(145deg,#15120f,#100e0b);overflow:hidden;box-shadow:0 25px 70px #0005}.dia-conversation-head{padding:15px 19px;border-bottom:1px solid #302a21;display:flex;align-items:center;justify-content:space-between;gap:12px}.dia-conversation-head>div{display:flex;align-items:center;gap:10px}.dia-avatar-small,.dia-message-avatar{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:#d4c1a1;color:#1b1711;font:700 17px Georgia,serif}.dia-conversation-head>div>div{display:grid;gap:3px}.dia-conversation-head b{font-size:12px}.dia-conversation-head small{font-size:10px;color:#968c7d}.dia-conversation-head>a{font-size:10px;color:#cbb894;text-decoration:none}
    .dia-messages{max-height:460px;min-height:190px;overflow:auto;padding:21px;display:grid;align-content:start;gap:22px}.dia-message{display:flex;align-items:flex-start;gap:12px}.dia-message-avatar{width:29px;height:29px;flex:0 0 29px;font-size:14px;border-radius:10px}.dia-message-you .dia-message-avatar{background:#393126;color:#e0c9a3}.dia-message-body{min-width:0;flex:1}.dia-message-body>b{display:block;font-size:11px;color:#dfcfb4;margin:2px 0 7px}.dia-message-mode{display:inline-block;margin-left:8px;color:#b69c74;font-size:9px;font-weight:700}.dia-message-body>p{margin:0;color:#d5cec3;font-size:13px;line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere}.dia-thinking{color:#a9a196!important;animation:diaPulse 1.2s ease-in-out infinite alternate}.dia-sources{display:grid;gap:7px;margin-top:12px;padding-top:10px;border-top:1px solid #302a21}.dia-sources>b{font-size:10px;color:#a9a196}.dia-sources a{font-size:11px;color:#d3bc95;overflow-wrap:anywhere}.dia-composer{margin:0 16px 12px;padding:13px;border:1px solid #51432f;border-radius:13px;background:#0e0c09}.dia-composer textarea{width:100%;resize:vertical;min-height:65px;border:0;outline:0;background:transparent;color:#f1ece4;font:13px/1.7 inherit}.dia-composer textarea::placeholder{color:#80776b}.dia-composer-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:8px}.dia-composer-hints{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.dia-composer-hints>span{font-size:9px;color:#81796d}.dia-mode-toggle{border:1px solid #51432f;border-radius:8px;padding:7px 9px;background:#18140f;color:#cdb58f;font-size:9px;font-weight:700;cursor:pointer}.dia-mode-toggle.active{background:#352a1b;color:#f0d8ad;border-color:#a38a64}.dia-composer-bottom button,.dia-primary{border:0;border-radius:9px;padding:10px 14px;background:linear-gradient(135deg,#dfcfb4,#b69c74);color:#1a160f;font-size:11px;font-weight:800;cursor:pointer}.dia-composer-bottom button:disabled{opacity:.45;cursor:not-allowed}.dia-error{margin:0 18px 10px;color:#f2a69b;font-size:11px}.dia-disclaimer{text-align:center;color:#777065;font-size:9px;line-height:1.6;margin:0 20px 17px}.dia-capability-note{display:flex;gap:12px;align-items:flex-start;margin-top:18px;padding:14px 16px;border:1px solid #2d281f;border-radius:12px;background:#12100d}.dia-capability-note>span{color:#cdb58f}.dia-capability-note p{margin:0;color:#968e82;font-size:10px;line-height:1.7}.dia-capability-note b{color:#d3c6b2}
    .dia-gate,.dia-loading{min-height:100vh;display:grid;place-items:center;padding:24px;background:#0b0a08;color:#f1ece4}.dia-gate-card{width:min(460px,100%);padding:32px;border:1px solid #302a21;border-radius:18px;background:#15120f}.dia-gate-card .dia-brand{padding:0 0 35px}.dia-gate-card h1{font:400 33px Georgia,serif;margin:15px 0}.dia-gate-card p{color:#a9a196;font-size:13px;line-height:1.75;margin:0 0 23px}.dia-primary{display:inline-flex;text-decoration:none}.dia-back{display:block;margin-top:19px;color:#a9a196;font-size:11px}.dia-loading{font-size:13px;color:#b7aa96}
    @keyframes diaPulse{from{opacity:.5}to{opacity:1}}@media(max-width:900px){.dia-sidebar{width:220px;flex-basis:220px}.dia-starters{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:680px){.dia-shell{display:block}.dia-sidebar{position:relative;width:100%;height:auto;min-height:0;padding:13px;border-right:0;border-bottom:1px solid #29251f}.dia-brand{padding:0 5px 14px}.dia-new-chat{margin-bottom:15px}.dia-sidebar nav{grid-template-columns:repeat(2,minmax(0,1fr))}.dia-sidebar-bottom{margin-top:14px}.dia-topbar{height:auto;min-height:70px;padding:13px 17px;flex-wrap:wrap}.dia-top-actions{gap:10px}.dia-work-area{padding:28px 13px 40px}.dia-starters{gap:7px}.dia-starters button{padding:11px 8px}.dia-starters button b{font-size:9px}.dia-conversation-head{padding:13px}.dia-conversation-head>a{max-width:130px;text-align:right;line-height:1.5}.dia-messages{padding:16px;max-height:55vh}.dia-composer{margin:0 10px 10px}.dia-composer-bottom>span{font-size:8px}}
    @media(prefers-reduced-motion:reduce){.dia-thinking{animation:none}}
  `}</style>;
}
