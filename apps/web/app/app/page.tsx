'use client';

import { FormEvent, CSSProperties, useEffect, useMemo, useState } from 'react';

type User = { id: string; name?: string; email?: string };
type Product = {
  name: string;
  label: string;
  description: string;
  icon: string;
  tags: string[];
  href: string;
  action: string;
  popular?: boolean;
};

const products: Product[] = [
  { name: 'IIA Business', label: 'Pro', description: 'Plan practical AI workflows, review business processes, and explore implementation support for your team.', icon: '▦', tags: ['Business AI', 'Workflows', 'Pro'], href: '/business/workspace', action: 'Explore business', popular: true },
  { name: 'Dia', label: 'AI Assistant', description: 'Ask questions, clarify ideas, and get help turning a task into clear next steps.', icon: '✦', tags: ['Chat', 'Research', 'Writing'], href: '/workspace', action: 'Start a conversation' },
  { name: 'Engineering Projects', label: 'Project marketplace', description: 'Buy engineering project samples with drawings, CAD/BIM assets, documentation, and project-specific Dia.', icon: '⌁', tags: ['Engineering', 'Drawings', 'Dia'], href: '/marketplace', action: 'Browse projects' },
  { name: 'AI Tools', label: 'Tools & workflows', description: 'Explore available AI services for documents, productivity, engineering, and creative work.', icon: '⌘', tags: ['Productivity', 'Documents', 'Analysis'], href: '/tools', action: 'Browse AI tools' },
  { name: 'Study & Learn', label: 'Study space', description: 'Work with study PDFs, practice quizzes, and review your answers.', icon: '▤', tags: ['PDF study', 'Quizzes', 'Learning'], href: '/learn', action: 'Open study space' },
];

const navItems = [
  ['⌂', 'Dashboard', '/app'],
  ['▦', 'Business', '/business'],
  ['▤', 'Learn', '/learn'],
  ['◇', 'Workplace', '/workplace'],
  ['⌘', 'Central tools', '/tools'],
  ['✦', 'Dia AI', '/workspace'],
  ['◉', 'Profile', '/profile'],
];

const quickActions = [
  { icon: '↥', title: 'Upload Document', detail: 'PDF, DOCX, TXT and more', href: '/workspace' },
  { icon: '▧', title: 'Generate Image', detail: 'Create visuals with available tools', href: '/tools' },
  { icon: '✦', title: 'Start Chat with Dia', detail: 'Ask your AI assistant', href: '/workspace' },
  { icon: '⌘', title: 'Explore AI Tools', detail: 'Open the central tools launcher', href: '/tools' },
];

export default function IiaAppDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isLight, setIsLight] = useState(false);
  const [search, setSearch] = useState('');
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Home');
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const [chatBusy, setChatBusy] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    async function restore() {
      const token = window.sessionStorage.getItem('iia_token') || '';
      if (!token) {
        if (active) setAuthChecked(true);
        return;
      }
      try {
        const response = await fetch('/api/auth/me', { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.user?.id) throw new Error('Session expired');
        if (active) setUser({ id: data.user.id, name: data.user.name || '', email: data.user.email || '' });
      } catch {
        window.sessionStorage.removeItem('iia_token');
        window.sessionStorage.removeItem('iia_user');
      } finally {
        if (active) setAuthChecked(true);
      }
    }
    void restore();
    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => [p.name, p.label, p.description, ...p.tags].join(' ').toLowerCase().includes(q));
  }, [search]);

  function handleLogout() {
    window.sessionStorage.removeItem('iia_token');
    window.sessionStorage.removeItem('iia_user');
    setUser(null);
    setStatus('You have been signed out on this device.');
  }

  async function askDia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = message.trim();
    if (!question || chatBusy) return;
    setChatBusy(true);
    setReply('');
    setStatus('');
    try {
      const token = window.sessionStorage.getItem('iia_token') || '';
      const headers = { 'content-type': 'application/json', authorization: `Bearer ${token}` };
      // Use the persistent conversation API so dashboard messages are retained
      // and can be reopened from the user's conversation history.
      const createResponse = await fetch('/api/conversations', {
        method: 'POST',
        headers,
        body: JSON.stringify({ space: 'general', title: question.slice(0, 80) }),
      });
      const created = await createResponse.json().catch(() => ({}));
      if (!createResponse.ok || typeof created.conversation?.id !== 'string') {
        throw new Error(created.message || 'Could not start a Dia conversation.');
      }
      const response = await fetch(`/api/conversations/${encodeURIComponent(created.conversation.id)}/turn`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: question }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Dia could not complete that request.');
      setReply(typeof data.answer === 'string' ? data.answer : 'Dia returned no text response.');
      setMessage('');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not connect to Dia. Please try again.');
    } finally {
      setChatBusy(false);
    }
  }

  function handleNav(label: string, href: string) {
    setActiveNav(label);
    if (href.startsWith('#')) {
      setStatus(label + ' is not connected as a dedicated dashboard module yet. The section is reserved for the next integration.');
      return;
    }
    window.location.href = href;
  }

  const name = user?.name?.trim() || user?.email?.split('@')[0] || 'Siddhartha Yadav';
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'SY';

  const palette = isLight ? {
    page: '#090a09', sidebar: '#080908', panel: '#10110f', panel2: '#171815', text: '#f4f0e7', muted: '#a6a095', border: '#2b2a25', accent: '#d7bd8a', soft: '#30291e', shadow: '0 14px 42px rgba(0,0,0,.24)'
  } : {
    page: '#090a09', sidebar: '#080908', panel: '#10110f', panel2: '#171815', text: '#f4f0e7', muted: '#a6a095', border: '#2b2a25', accent: '#d7bd8a', soft: '#30291e', shadow: '0 14px 42px rgba(0,0,0,.24)'
  };
  const styles: Record<string, CSSProperties> = {
    shell: { minHeight: '100vh', background: palette.page, color: palette.text, display: 'flex', fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif', fontSize: 14 },
    sidebar: { width: 248, flex: '0 0 248px', minHeight: '100vh', background: palette.sidebar, borderRight: `1px solid ${palette.border}`, display: 'flex', flexDirection: 'column', padding: '25px 16px 18px', position: 'sticky', top: 0, height: '100vh' },
    brand: { display: 'flex', alignItems: 'center', gap: 11, padding: '2px 10px 28px' },
    brandIcon: { width: 37, height: 37, borderRadius: 12, display: 'grid', placeItems: 'center', color: '#211b11', background: 'linear-gradient(135deg,#e8d2a7,#9c8152)', fontSize: 22, fontWeight: 800, boxShadow: '0 7px 20px rgba(117,93,255,.25)' },
    nav: { display: 'grid', gap: 5 },
    main: { minWidth: 0, flex: 1, padding: '0 34px 44px' },
    topbar: { height: 82, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18, borderBottom: `1px solid ${palette.border}`, marginBottom: 30 },
    search: { width: 'min(470px, 100%)', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', border: `1px solid ${palette.border}`, borderRadius: 12, background: palette.panel, color: palette.muted },
    section: { border: `1px solid ${palette.border}`, background: palette.panel, borderRadius: 18, boxShadow: palette.shadow },
    sectionTitle: { margin: 0, fontSize: 17, letterSpacing: '-.025em', fontWeight: 700 },
    muted: { color: palette.muted },
    productGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 },
    card: { border: `1px solid ${palette.border}`, background: palette.panel, borderRadius: 16, padding: 19, minWidth: 0, display: 'flex', flexDirection: 'column', minHeight: 228, boxShadow: palette.shadow },
    primaryButton: { border: 0, borderRadius: 10, padding: '10px 13px', background: palette.accent, color: '#211b11', fontWeight: 700, textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7 },
    quietButton: { border: `1px solid ${palette.border}`, borderRadius: 10, padding: '10px 12px', background: palette.panel2, color: palette.text, fontWeight: 600, textDecoration: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7 },
  };

  if (!authChecked) return <main style={{ ...styles.shell, alignItems: 'center', justifyContent: 'center' }}><p style={{ color: palette.muted }}>Checking your IIA session…</p></main>;
  if (!user) return (
    <main style={{ ...styles.shell, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <section style={{ ...styles.section, width: 'min(460px,100%)', padding: 32, textAlign: 'center' }}>
        <div style={{ ...styles.brandIcon, margin: '0 auto 18px', width: 50, height: 50, fontSize: 27 }}>i</div>
        <h1 style={{ fontSize: 27, margin: '0 0 10px' }}>Your IIA workspace</h1>
        <p style={{ color: palette.muted, lineHeight: 1.7, margin: '0 0 24px' }}>Sign in to open your personalized dashboard. Your existing IIA session is checked before dashboard content is shown.</p>
        <a href="/login" style={styles.primaryButton}>Sign in or create account <span>→</span></a>
        <p style={{ color: palette.muted, fontSize: 12, marginTop: 20 }}>Already signed in? Return here after signing in to refresh your session.</p>
      </section>
    </main>
  );

  return (
    <main style={styles.shell}>
      <aside style={styles.sidebar} className="iia-dashboard-sidebar">
        <div style={styles.brand}>
          <div style={styles.brandIcon}>i</div>
          <div><div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-.04em' }}><span style={{ fontFamily: 'Georgia, serif', fontSize: 28, letterSpacing: '-.06em' }}>IIA</span></div><div style={{ color: palette.muted, fontSize: 10, marginTop: 4 }}>Integrated Intelligence Agent</div></div>
        </div>
        <div style={{ color: palette.muted, fontSize: 10, fontWeight: 800, letterSpacing: '.15em', padding: '0 12px 11px' }}>WORKSPACE</div>
        <nav style={styles.nav} aria-label="Main navigation">
          {navItems.map(([icon, label, href]) => <button key={label} onClick={() => handleNav(label, href)} aria-current={activeNav === label ? 'page' : undefined} style={{ border: 0, width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 13, padding: '11px 12px', borderRadius: 10, background: activeNav === label ? palette.soft : 'transparent', color: activeNav === label ? palette.accent : palette.muted, fontWeight: activeNav === label ? 700 : 550, cursor: 'pointer' }}><span style={{ width: 18, textAlign: 'center', fontSize: 17 }}>{icon}</span><span style={{ flex: 1 }}>{label}</span>{label === 'IIA Business' ? <span style={{ fontSize: 9, color: palette.accent }}>PRO</span> : null}</button>)}
        </nav>
        <div style={{ marginTop: 'auto', borderTop: `1px solid ${palette.border}`, paddingTop: 16 }}>
          <div style={{ padding: '10px 11px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 34, height: 34, borderRadius: 12, background: palette.soft, color: palette.accent, display: 'grid', placeItems: 'center', fontWeight: 800 }}>{initials}</div>
            <div style={{ minWidth: 0, flex: 1 }}><div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div><div style={{ color: palette.muted, fontSize: 11, marginTop: 3 }}>Integrated Intelligence Agent</div></div>
          </div>
          <button onClick={handleLogout} style={{ width: '100%', border: 0, background: 'transparent', color: palette.muted, padding: '11px 12px', textAlign: 'left', borderRadius: 10, cursor: 'pointer' }}>↪ &nbsp; Log out</button>
        </div>
      </aside>

      <div style={styles.main}>
        <header style={styles.topbar} className="iia-dashboard-topbar">
          <label style={styles.search}><span aria-hidden="true">⌕</span><input aria-label="Search anything" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." style={{ minWidth: 0, flex: 1, border: 0, outline: 0, background: 'transparent', color: palette.text }} /><kbd style={{ whiteSpace: 'nowrap', fontSize: 10, border: `1px solid ${palette.border}`, borderRadius: 5, padding: '3px 6px', color: palette.muted }}>⌘ K</kbd></label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button aria-label="Toggle theme" title="Toggle theme" onClick={() => setIsLight((v) => !v)} style={{ ...styles.quietButton, padding: 10, width: 40, height: 40 }}>{isLight ? '☾' : '☼'}</button>
            <div style={{ position: 'relative' }}>
              <button aria-label="Notifications" title="Notifications" onClick={() => setNoticeOpen((v) => !v)} style={{ ...styles.quietButton, padding: 10, width: 40, height: 40 }}>♧</button>
              {noticeOpen ? <div style={{ position: 'absolute', right: 0, top: 48, zIndex: 5, width: 250, padding: 16, border: `1px solid ${palette.border}`, borderRadius: 12, background: palette.panel, boxShadow: palette.shadow }}><b>You're all caught up</b><p style={{ color: palette.muted, lineHeight: 1.5, marginBottom: 0 }}>New product and workspace notifications will appear here when available.</p></div> : null}
            </div>
            <div title={user.email || name} style={{ width: 39, height: 39, borderRadius: 13, background: palette.soft, color: palette.accent, display: 'grid', placeItems: 'center', fontWeight: 800 }}>{initials}</div>
          </div>
        </header>

        <section style={{ ...styles.section, padding: '27px 28px', marginBottom: 28, overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', width: 230, height: 230, borderRadius: '50%', right: -65, top: -115, background: 'radial-gradient(circle,rgba(139,112,255,.19),transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ color: palette.accent, fontSize: 11, fontWeight: 800, letterSpacing: '.13em', marginBottom: 12 }}>YOUR AI WORKSPACE</div>
          <h1 style={{ fontSize: 'clamp(25px,3vw,35px)', lineHeight: 1.15, letterSpacing: '-.05em', margin: '0 0 8px' }}>Welcome back, {name}.</h1>
          <p style={{ color: palette.muted, margin: '0 0 22px', lineHeight: 1.6 }}>What would you like to make progress on today?</p>
          <form onSubmit={askDia} style={{ border: `1px solid ${palette.border}`, background: palette.panel2, borderRadius: 14, padding: 8, display: 'flex', gap: 8, position: 'relative', zIndex: 1 }}>
            <span style={{ padding: '11px 7px', color: palette.accent }}>✦</span>
            <input aria-label="Ask IIA anything" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask IIA anything..." style={{ minWidth: 0, flex: 1, border: 0, outline: 0, background: 'transparent', color: palette.text, padding: '8px 0' }} />
            <button type="submit" disabled={chatBusy || !message.trim()} style={{ ...styles.primaryButton, opacity: chatBusy || !message.trim() ? .55 : 1 }}>{chatBusy ? 'Thinking…' : 'Ask Dia ↑'}</button>
          </form>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 13 }}>
            {['Summarize document', 'Generate image', 'Analyze video', 'Create presentation'].map((chip) => <button key={chip} onClick={() => { setMessage(chip); setStatus(chip === 'Summarize document' ? 'Add your document in the workspace, then ask Dia to summarize it.' : chip === 'Generate image' ? 'Image generation is not connected as a dashboard action yet.' : chip === 'Analyze video' ? 'Video analysis is not connected as a dashboard action yet.' : 'Ask Dia to outline your presentation, then continue in the workspace.'); }} style={{ ...styles.quietButton, borderRadius: 999, fontSize: 12, padding: '8px 11px', fontWeight: 550 }}>{chip} <span style={{ color: palette.accent }}>↗</span></button>)}
          </div>
          {reply ? <div role="status" style={{ marginTop: 18, borderLeft: `3px solid ${palette.accent}`, background: palette.panel2, borderRadius: '0 10px 10px 0', padding: 14, lineHeight: 1.65, whiteSpace: 'pre-wrap' }}><b style={{ display: 'block', marginBottom: 7 }}>Dia's response</b>{reply}</div> : null}
          {status ? <p role="status" style={{ color: palette.muted, margin: '13px 0 0', lineHeight: 1.5 }}>{status}</p> : null}
        </section>

        <section style={{ marginBottom: 29 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 12, marginBottom: 15 }}><div><h2 style={styles.sectionTitle}>Explore Our Products</h2><p style={{ color: palette.muted, margin: '6px 0 0' }}>One AI workspace for learning, creating and growing.</p></div><a href="/tools" style={{ color: palette.accent, textDecoration: 'none', fontWeight: 700, whiteSpace: 'nowrap' }}>View all tools ↗</a></div>
          <div style={styles.productGrid} className="iia-dashboard-products">
            {filteredProducts.map((product) => <article key={product.name} style={styles.card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 18 }}><div style={{ width: 42, height: 42, borderRadius: 13, display: 'grid', placeItems: 'center', background: palette.soft, color: palette.accent, fontSize: 21 }}>{product.icon}</div>{product.popular ? <span style={{ color: palette.accent, fontSize: 10, fontWeight: 800, background: palette.soft, padding: '5px 8px', borderRadius: 99 }}>POPULAR</span> : <span style={{ color: palette.muted, fontSize: 10, border: `1px solid ${palette.border}`, padding: '5px 8px', borderRadius: 99 }}>{product.label}</span>}</div>
              <h3 style={{ fontSize: 16, margin: '0 0 8px', letterSpacing: '-.025em' }}>{product.name}</h3>
              <p style={{ color: palette.muted, lineHeight: 1.55, margin: '0 0 13px', fontSize: 12 }}>{product.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 'auto', marginBottom: 15 }}>{product.tags.map((tag) => <span key={tag} style={{ color: palette.muted, background: palette.panel2, borderRadius: 6, padding: '4px 6px', fontSize: 10 }}>{tag}</span>)}</div>
              <a href={product.href} style={{ ...styles.quietButton, fontSize: 12, padding: '9px 10px' }}>{product.action} <span>↗</span></a>
            </article>)}
            {filteredProducts.length === 0 ? <p style={{ color: palette.muted }}>No products match “{search}”. Try another search.</p> : null}
          </div>
        </section>

        <section style={{ marginBottom: 29 }}>
          <div style={{ marginBottom: 15 }}><h2 style={styles.sectionTitle}>Quick Actions</h2><p style={{ color: palette.muted, margin: '6px 0 0' }}>Jump straight into your next task.</p></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 12 }} className="iia-dashboard-quick">
            {quickActions.map((item) => <a key={item.title} href={item.href} onClick={(event) => { if (item.href.startsWith('#')) { event.preventDefault(); setStatus(item.title + ' is not connected as a dedicated dashboard action yet.'); } }} style={{ ...styles.section, padding: 17, display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: palette.text }}><span style={{ width: 40, height: 40, flex: '0 0 40px', borderRadius: 12, display: 'grid', placeItems: 'center', background: palette.soft, color: palette.accent, fontSize: 20 }}>{item.icon}</span><span style={{ minWidth: 0 }}><b style={{ display: 'block', fontSize: 12 }}>{item.title}</b><small style={{ display: 'block', color: palette.muted, marginTop: 5, lineHeight: 1.4 }}>{item.detail}</small></span></a>)}
          </div>
        </section>

        <section id="projects" style={{ ...styles.section, padding: 22 }}>
          <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between', gap: 12, marginBottom: 17 }}><div><h2 style={styles.sectionTitle}>Applications & Products</h2><p style={{ color: palette.muted, margin: '6px 0 0' }}>Everything you need in one place.</p></div><span style={{ color: palette.muted, fontSize: 11 }}>{filteredProducts.length} products</span></div>
          <div style={{ display: 'grid', gap: 10 }}>
            {filteredProducts.map((product) => <div key={product.name} style={{ border: `1px solid ${palette.border}`, borderRadius: 12, padding: '14px 15px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ width: 40, height: 40, flex: '0 0 40px', display: 'grid', placeItems: 'center', borderRadius: 12, background: palette.soft, color: palette.accent, fontSize: 19 }}>{product.icon}</div>
              <div style={{ flex: 1, minWidth: 180 }}><div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}><b>{product.name}</b>{product.popular ? <span style={{ color: palette.accent, background: palette.soft, fontSize: 9, fontWeight: 800, padding: '4px 6px', borderRadius: 5 }}>POPULAR</span> : null}<span style={{ color: palette.muted, fontSize: 11 }}>{product.label}</span></div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 7 }}>{product.tags.map((tag) => <span key={tag} style={{ color: palette.muted, fontSize: 10, background: palette.panel2, padding: '4px 6px', borderRadius: 5 }}>{tag}</span>)}</div></div>
              <a href={product.href} style={{ ...styles.quietButton, fontSize: 12, padding: '9px 12px' }}>{product.action} ↗</a>
            </div>)}
          </div>
        </section>
        <footer style={{ padding: '24px 0 0', color: palette.muted, fontSize: 11 }}>Integrated Intelligence Agent · One workspace for useful AI.</footer>
      </div>
      <style jsx global>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        button, input { font: inherit; }
        button:focus-visible, a:focus-visible, input:focus-visible { outline: 2px solid ${palette.accent}; outline-offset: 3px; }
        @media (max-width: 1100px) {
          .iia-dashboard-sidebar { width: 218px !important; flex-basis: 218px !important; }
          .iia-dashboard-products, .iia-dashboard-quick { grid-template-columns: repeat(2, minmax(0,1fr)) !important; }
        }
        @media (max-width: 720px) {
          .iia-dashboard-sidebar { width: 100% !important; height: auto !important; min-height: 0 !important; position: relative !important; padding: 14px !important; border-right: 0 !important; border-bottom: 1px solid ${palette.border}; }
          .iia-dashboard-sidebar nav { grid-template-columns: repeat(2, minmax(0,1fr)); }
          .iia-dashboard-sidebar nav button { font-size: 12px; }
          .iia-dashboard-sidebar > div:last-child { margin-top: 14px !important; }
          main:has(.iia-dashboard-sidebar) { display: block !important; }
          .iia-dashboard-topbar { height: auto !important; min-height: 74px; padding: 15px 0; flex-wrap: wrap; }
          .iia-dashboard-products, .iia-dashboard-quick { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  );
}
