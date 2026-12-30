'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

type User = { id: string; name?: string; email?: string };
type Capability = { id: string; name: string; description: string; category: string; status: 'implemented' | 'verified' | 'planned' };
type Summary = { registered: number; implemented: number; verified: number; planned: number };

const navigation = [
  { icon: '⌂', label: 'Overview', href: '/app' },
  { icon: '▦', label: 'Explore collection', href: '/shop' },
  { icon: '✳', label: 'Build with Dia', href: '/build' },
  { icon: '◇', label: 'My Projects', href: '/projects' },
  { icon: '✦', label: 'Ask Dia', href: '/app#ask-dia' },
  { icon: '▤', label: 'Documents', href: '/workspace' },
  { icon: '◫', label: 'Learning', href: '/learn' },
  { icon: '▧', label: 'Business workspace', href: '/business/workspace' },
  { icon: '⌘', label: 'AI services', href: '/services' },
];

const workspaces = [
  { icon: '▤', title: 'Education & learning', description: 'Study materials, supported PDF workflows and quiz experiences.', href: '/learn', tag: 'Learning' },
  { icon: '⌁', title: 'Engineering', description: 'Explore engineering documents, BOQ and QA/QC support workflows.', href: '/shop?category=Engineering', tag: 'Engineering' },
  { icon: '▧', title: 'Business & operations', description: 'Organize business work and use supported document workflows.', href: '/business/workspace', tag: 'Business' },
  { icon: '⌕', title: 'Research & writing', description: 'Review supplied material, organize evidence and prepare professional drafts.', href: '/business/review', tag: 'Research' },
  { icon: '⌘', title: 'Software & digital', description: 'Explore digital products, development support and available services.', href: '/tools', tag: 'Digital' },
  { icon: '✧', title: 'Design & marketing', description: 'Explore available concept, content and campaign capabilities.', href: '/services', tag: 'Creative' },
];

const quickPrompts = [
  'Help me understand a difficult topic',
  'Review a document I am working on',
  'Plan my project step by step',
  'Create a study practice plan',
];

const integrationRoadmap = [
  { title: 'CV & career preparation', detail: 'CV review and interview-practice components from the separate repository are being assessed before integration.' },
  { title: 'Website review & redesign', detail: 'The separate website-audit prototype will be integrated only after its code and output quality are verified.' },
  { title: 'Expanded quiz studio', detail: 'The existing quiz foundation can grow into question generation, saved practice and exam analytics after acceptance testing.' },
];

function statusLabel(status: Capability['status']) {
  if (status === 'verified') return 'Verified';
  if (status === 'implemented') return 'Implemented · verification pending';
  return 'Planned';
}

export default function Dia4AIWorkspace() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [capabilities, setCapabilities] = useState<Capability[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [hasActiveEntitlement, setHasActiveEntitlement] = useState(false);
  const [entitlementChecked, setEntitlementChecked] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const savedToken = window.sessionStorage.getItem('iia_token') || '';
      if (active) setToken(savedToken);
      const registryRequest = fetch('/api/capabilities', { cache: 'no-store' })
        .then(async (response) => {
          if (!response.ok) return;
          const data = await response.json().catch(() => ({}));
          if (!active) return;
          if (Array.isArray(data.capabilities)) setCapabilities(data.capabilities);
          if (data.summary && typeof data.summary.registered === 'number') setSummary(data.summary);
        })
        .catch(() => undefined);

      if (!savedToken) {
        await registryRequest;
        if (active) { setAuthChecked(true); setEntitlementChecked(true); }
        return;
      }
      try {
        const response = await fetch('/api/auth/me', { cache: 'no-store', headers: { authorization: `Bearer ${savedToken}` } });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.user?.id) throw new Error('Session expired');
        if (active) setUser({ id: data.user.id, name: data.user.name || '', email: data.user.email || '' });
        try {
          const entitlementResponse = await fetch('/api/payments/entitlement', { cache: 'no-store', headers: { authorization: `Bearer ${savedToken}` } });
          const entitlementData = await entitlementResponse.json().catch(() => ({}));
          if (active && entitlementResponse.ok) setHasActiveEntitlement(entitlementData.active === true);
        } catch {
          if (active) setHasActiveEntitlement(false);
        }
      } catch {
        window.sessionStorage.removeItem('iia_token');
        window.sessionStorage.removeItem('iia_user');
        if (active) { setToken(''); setHasActiveEntitlement(false); }
      } finally {
        await registryRequest;
        if (active) { setAuthChecked(true); setEntitlementChecked(true); }
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  const visibleWorkspaces = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return workspaces;
    return workspaces.filter((item) => `${item.title} ${item.description} ${item.tag}`.toLowerCase().includes(q));
  }, [search]);

  const visibleCapabilities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return capabilities.slice(0, 6);
    return capabilities.filter((item) => `${item.id} ${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)).slice(0, 8);
  }, [capabilities, search]);

  async function askDia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = message.trim();
    if (!question || busy || !token) return;
    setBusy(true);
    setError('');
    setAnswer('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: question }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.message === 'string' ? data.message : 'Dia could not complete this request.');
      setAnswer(typeof data.answer === 'string' ? data.answer : 'Dia returned an empty response.');
      setMessage('');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Dia could not connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    window.sessionStorage.removeItem('iia_token');
    window.sessionStorage.removeItem('iia_user');
    window.location.assign('/');
  }

  const displayName = user?.name?.trim() || user?.email?.split('@')[0] || 'there';
  const initials = displayName.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'D';

  if (!authChecked) return <main className="dia-workspace-loading">Opening your Dia4AI workspace…</main>;
  if (!user) return (
    <main className="dia-workspace-gate">
      <section className="dia-gate-card">
        <Link href="/" className="dia-workspace-brand"><span>D</span><b>Dia4AI</b></Link>
        <p className="dia-workspace-eyebrow">YOUR UNIFIED AI WORKSPACE</p>
        <h1>One place for all your work.</h1>
        <p>Sign in to open your projects, documents, learning tools and Dia assistant. Your account brings your projects, documents and tools together.</p>
        <Link href="/login" className="dia-primary-action">Sign in or create account <span>↗</span></Link>
        <Link href="/" className="dia-back-link">Return to Dia4AI home</Link>
      </section>
    </main>
  );

  return (
    <main className={sidebarCollapsed ? 'dia-workspace-shell sidebar-collapsed' : 'dia-workspace-shell'}>
      <aside className="dia-workspace-sidebar">
        <Link href="/" className="dia-workspace-brand"><span>D</span><b>Dia4AI</b></Link>
        <p className="dia-sidebar-caption">YOUR WORKSPACE</p>
        <nav aria-label="Workspace navigation">
          {navigation.map((item) => <Link key={item.href} href={item.href} title={sidebarCollapsed ? item.label : undefined} className={item.href === '/app' ? 'active' : ''}><span>{item.icon}</span><span className="dia-nav-label">{item.label}</span></Link>)}
        </nav>
        <div className="dia-sidebar-bottom">
          <div className="dia-user-chip"><span>{initials}</span><div><b>{displayName}</b><small>{user.email || 'Dia4AI account'}</small></div></div>
          <button type="button" onClick={signOut}>↪ Sign out</button>
        </div>
      </aside>

      <div className="dia-workspace-main">
        <header className="dia-workspace-topbar">
          <div><p className="dia-workspace-eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Good to see you, {displayName}.</h1></div>
          <div className="dia-topbar-actions"><button type="button" className="dia-sidebar-toggle" onClick={() => setSidebarCollapsed(value => !value)} aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Minimize sidebar'} aria-expanded={!sidebarCollapsed}>{sidebarCollapsed ? '☰' : '⇤'}</button><label className="dia-workspace-search"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your tools and work…" aria-label="Search tools and work"/></label><Link href="/support">Help</Link><span className="dia-avatar">{initials}</span></div>
        </header>

        <section className="dia-workspace-hero">
          <div className="dia-hero-copy"><p className="dia-workspace-eyebrow">LEARN · CREATE · GROW</p><h2>What would you like<br/><em>to make possible?</em></h2><p>Find a ready-made solution or bring your own idea. Dia helps you understand the work, organize the steps and move toward a real result.</p><div className="dia-hero-actions"><Link href="/shop" className="dia-primary-action">Explore Our Collection <span>↗</span></Link><Link href="/build" className="dia-secondary-action">Have an Idea? Build It <span>↗</span></Link></div></div>
          <div className="dia-hero-orbit" aria-hidden="true"><div className="dia-orbit-ring dia-ring-one"/><div className="dia-orbit-ring dia-ring-two"/><div className="dia-orbit-core">D<span>✦</span></div><i className="dia-orbit-dot dia-dot-one"/><i className="dia-orbit-dot dia-dot-two"/><i className="dia-orbit-dot dia-dot-three"/></div>
        </section>

        <section id="ask-dia" className="dia-ask-panel">
          <div className="dia-ask-heading"><span className="dia-ask-icon">✦</span><div><h2>Ask Dia</h2><p>Your assistant is here while you work.</p></div><span className="dia-live-label">AI ASSISTANT</span></div>
          <form onSubmit={askDia} className="dia-ask-form"><textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={2} maxLength={8000} placeholder="Describe a question, task or problem you want help with…" aria-label="Message Dia"/><div><small>For complex tasks, access and fair-use limits may apply.</small><button type="submit" disabled={busy || !message.trim()}>{busy ? 'Thinking…' : 'Send to Dia ↑'}</button></div></form>
          {error ? <p className="dia-inline-error" role="alert">{error}</p> : null}
          {answer ? <div className="dia-answer" role="status"><b>Dia's response</b><p>{answer}</p><Link href="/dia">Continue in Dia chat ↗</Link></div> : null}
        </section>

        <section className="dia-product-access-section" aria-labelledby="dia-product-access-title">
          <div className="dia-section-heading"><div><p className="dia-workspace-eyebrow">DIA4AI PRODUCT COLLECTION</p><h2 id="dia-product-access-title">Explore products after subscription</h2><p>Marketplace categories, digital products and professional services in one collection.</p></div>{hasActiveEntitlement ? <Link href="/shop">Open full collection ↗</Link> : <span className="dia-collection-locked">SUBSCRIPTION ACCESS</span>}</div>
          {hasActiveEntitlement ? <div className="dia-product-access-grid">
            <Link href="/shop?category=Marketplace"><b>Marketplace</b><span>Products, materials, equipment, services, projects and skills</span><small>Explore categories ↗</small></Link>
            <Link href="/shop?category=Engineering"><b>Construction & Engineering</b><span>BOQ, AutoCAD, QA/QC documents and technical services</span><small>Explore products ↗</small></Link>
            <Link href="/shop?category=Digital%20development"><b>Digital Products</b><span>Websites, software, templates and custom digital work</span><small>Explore products ↗</small></Link>
          </div> : <div className="dia-subscription-gate">
            <div><span className="dia-lock-icon">⌑</span><div><b>Unlock the Dia4AI collection</b><p>Planned subscription: US$4 for 30 days. Product access activates only after verified payment.</p></div></div>
            <button type="button" disabled title="Checkout is not yet enabled">Subscription checkout not yet available</button>
            <small>{entitlementChecked ? 'No active subscription was found on this account.' : 'Checking subscription status…'} We will not collect payment until secure checkout and access verification are ready.</small>
          </div>}
        </section>

        <section className="dia-section-block">
          <div className="dia-section-heading"><div><p className="dia-workspace-eyebrow">ONE ECOSYSTEM</p><h2>Explore by field</h2><p>Different kinds of work, connected through one account and one assistant.</p></div><Link href="/shop">Open collection ↗</Link></div>
          {hasActiveEntitlement ? <div className="dia-field-grid">
            {visibleWorkspaces.map((item) => <Link href={item.href} key={item.title} className="dia-field-card"><span className="dia-field-icon">{item.icon}</span><span className="dia-field-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.description}</p><span className="dia-card-link">Explore area ↗</span></Link>)}
            {visibleWorkspaces.length === 0 ? <p className="dia-empty-search">No workspace areas match that search.</p> : null}
          </div> : <p className="dia-gated-field-note">Your product and workspace collection becomes available after an active subscription is verified. The assistant area above remains separate.</p>}
        </section>

        <section className="dia-section-block dia-tools-section">
          <div className="dia-section-heading"><div><p className="dia-workspace-eyebrow">REAL IMPLEMENTATION STATUS</p><h2>Capabilities inside Dia4AI</h2><p>We show what is implemented, verified or still planned. A listing is not a promise that a feature is ready.</p></div><Link href="/services">View capability catalogue ↗</Link></div>
          <div className="dia-capability-summary">
            <div><b>{summary?.registered ?? capabilities.length}</b><span>Registered</span></div>
            <div><b>{summary?.verified ?? 0}</b><span>Verified</span></div>
            <div><b>{summary?.implemented ?? 0}</b><span>Implemented</span></div>
            <div><b>{summary?.planned ?? 0}</b><span>Planned</span></div>
          </div>
          <div className="dia-capability-list">
            {visibleCapabilities.map((item) => <article key={item.id}><div><span>{item.id}</span><b>{item.name}</b><p>{item.description}</p></div><span className={`dia-status-pill dia-status-${item.status}`}>{statusLabel(item.status)}</span></article>)}
            {visibleCapabilities.length === 0 ? <p className="dia-empty-search">No matching capabilities were returned by the service registry.</p> : null}
          </div>
        </section>

        <section className="dia-section-block dia-roadmap-section">
          <div className="dia-section-heading"><div><p className="dia-workspace-eyebrow">COMING INTO THE COLLECTION</p><h2>More tools, carefully integrated</h2><p>Useful work from the other repositories will join only after code review, integration and acceptance tests.</p></div></div>
          <div className="dia-roadmap-grid">{integrationRoadmap.map((item) => <article key={item.title}><span>INTEGRATION REVIEW</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}</div>
        </section>

        <footer className="dia-workspace-footer"><span>Dia4AI · Learn · Create · Grow.</span><span>Purchasable listings must pass availability and delivery checks.</span></footer>
      </div>

      <style jsx global>{`
        *{box-sizing:border-box}body{margin:0;background:#f4f6fb;color:#14203b;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        a{color:inherit}.dia-workspace-shell{min-height:100vh;display:flex;background:#f4f6fb;color:#14203b}.dia-workspace-sidebar{width:250px;flex:0 0 250px;position:sticky;top:0;height:100vh;background:#0f1b3d;color:#eaf0ff;padding:24px 16px 17px;display:flex;flex-direction:column}.dia-workspace-brand{display:flex;align-items:center;gap:10px;text-decoration:none;padding:3px 8px 29px;font-size:17px;letter-spacing:-.04em}.dia-workspace-brand>span{width:37px;height:37px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(135deg,#2056ff,#7b2cf5);color:#fff;font:700 24px Georgia,serif;box-shadow:0 8px 22px #2056ff40}.dia-sidebar-caption,.dia-workspace-eyebrow{font-size:9px;font-weight:850;letter-spacing:.16em;color:#7484aa;margin:0}.dia-workspace-sidebar nav{display:grid;gap:5px}.dia-workspace-sidebar nav a{display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:9px;color:#b4c0dc;text-decoration:none;font-size:11px;transition:background .18s,color .18s}.dia-workspace-sidebar nav a>span{width:19px;text-align:center;font-size:16px;color:#92a8e2}.dia-workspace-sidebar nav a:hover,.dia-workspace-sidebar nav a.active{background:#1d2d56;color:#fff}.dia-workspace-sidebar nav a.active{box-shadow:inset 3px 0 #4d82ff}.dia-sidebar-bottom{margin-top:auto;border-top:1px solid #ffffff1c;padding-top:15px}.dia-user-chip{display:flex;align-items:center;gap:9px;padding:8px 5px}.dia-user-chip>span,.dia-avatar{width:34px;height:34px;border-radius:11px;background:#253b70;color:#dce7ff;display:grid;place-items:center;font-size:11px;font-weight:800}.dia-user-chip>div{min-width:0;display:grid;gap:3px}.dia-user-chip b{font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dia-user-chip small{font-size:9px;color:#94a4c8;overflow:hidden;text-overflow:ellipsis}.dia-sidebar-bottom button{width:100%;border:0;background:transparent;color:#aab8d8;text-align:left;padding:10px 8px;font-size:11px;cursor:pointer}
        .dia-nav-label{min-width:0}.dia-sidebar-toggle{width:34px;height:34px;flex:0 0 34px;border:1px solid #dce3f0;border-radius:9px;background:#fff;color:#263d70;font-size:17px;cursor:pointer}.dia-workspace-shell.sidebar-collapsed .dia-workspace-sidebar{width:76px;flex-basis:76px;padding-left:10px;padding-right:10px}.dia-workspace-shell.sidebar-collapsed .dia-workspace-brand{justify-content:center;padding-left:0;padding-right:0}.dia-workspace-shell.sidebar-collapsed .dia-workspace-brand b,.dia-workspace-shell.sidebar-collapsed .dia-sidebar-caption,.dia-workspace-shell.sidebar-collapsed .dia-nav-label,.dia-workspace-shell.sidebar-collapsed .dia-user-chip>div,.dia-workspace-shell.sidebar-collapsed .dia-sidebar-bottom button{display:none}.dia-workspace-shell.sidebar-collapsed .dia-workspace-sidebar nav a{justify-content:center;padding:12px 8px}.dia-workspace-shell.sidebar-collapsed .dia-workspace-sidebar nav a>span{width:auto}.dia-workspace-shell.sidebar-collapsed .dia-user-chip{justify-content:center;padding-left:0;padding-right:0}.dia-workspace-shell.sidebar-collapsed .dia-sidebar-bottom{display:flex;justify-content:center}.dia-workspace-shell.sidebar-collapsed .dia-workspace-brand>span{background:#2056ff;box-shadow:none}
        .dia-product-access-section{margin-top:31px;padding:20px;border:1px solid #dfe6f2;border-radius:16px;background:#fff}.dia-gated-field-note{padding:18px;border:1px dashed #cbd6e9;border-radius:12px;background:#f8faff;color:#74819a;font-size:10px;line-height:1.7}.dia-collection-locked{font-size:8px;font-weight:850;letter-spacing:.12em;padding:7px 9px;border-radius:99px;background:#edf2ff;color:#2859d7}.dia-product-access-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.dia-product-access-grid a{display:flex;flex-direction:column;gap:8px;padding:17px;border:1px solid #e1e6ef;border-radius:12px;background:#fbfcff;text-decoration:none}.dia-product-access-grid a>b{font-size:13px}.dia-product-access-grid a>span{font-size:10px;line-height:1.6;color:#75819a}.dia-product-access-grid a>small{margin-top:auto;font-size:9px;font-weight:800;color:#2056ff}.dia-subscription-gate{padding:18px;border:1px solid #dbe4f5;border-radius:13px;background:#f8faff}.dia-subscription-gate>div{display:flex;align-items:center;gap:12px}.dia-lock-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:11px;background:#e9efff;color:#2056ff;font-size:22px}.dia-subscription-gate b{font-size:13px}.dia-subscription-gate p{font-size:10px;color:#74819a;margin:5px 0 0}.dia-subscription-gate button{margin-top:15px;border:0;border-radius:8px;padding:11px 14px;background:#2056ff;color:#fff;font-size:10px;font-weight:800;opacity:.55;cursor:not-allowed}.dia-subscription-gate>small{display:block;margin-top:9px;font-size:9px;color:#8994a8;line-height:1.6}
        .dia-workspace-main{min-width:0;flex:1;padding:0 34px 35px;max-width:1800px;margin:0 auto}.dia-workspace-topbar{min-height:83px;display:flex;align-items:center;justify-content:space-between;gap:20px;border-bottom:1px solid #e1e6f0;margin-bottom:25px}.dia-workspace-topbar h1{font-size:17px;letter-spacing:-.03em;margin:5px 0 0}.dia-topbar-actions{display:flex;align-items:center;gap:15px}.dia-topbar-actions>a{font-size:11px;color:#52617e;text-decoration:none}.dia-workspace-search{width:min(340px,35vw);display:flex;align-items:center;gap:8px;padding:10px 12px;background:#fff;border:1px solid #e0e6f1;border-radius:10px;color:#7886a0}.dia-workspace-search input{min-width:0;width:100%;border:0;outline:0;background:transparent;color:#14203b;font:11px inherit}.dia-avatar{width:36px;height:36px;background:#e6ecff;color:#2857c5}
        .dia-workspace-hero{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:25px;padding:34px 39px;border-radius:19px;background:radial-gradient(circle at 82% 20%,#7b2cf566,transparent 30%),linear-gradient(115deg,#0f1b3d,#1b3470 62%,#283f8e);color:#fff;box-shadow:0 18px 42px #162b5c20}.dia-hero-copy{max-width:650px;position:relative;z-index:1}.dia-workspace-hero .dia-workspace-eyebrow{color:#9eb8ff}.dia-workspace-hero h2{font:500 clamp(29px,4vw,43px)/1.08 Georgia,serif;letter-spacing:-.045em;margin:14px 0 12px}.dia-workspace-hero h2 em{font-style:normal;color:#9ec0ff}.dia-workspace-hero p:not(.dia-workspace-eyebrow){max-width:580px;color:#d0daf1;font-size:12px;line-height:1.8;margin:0}.dia-hero-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.dia-primary-action,.dia-secondary-action{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:11px 15px;border-radius:9px;text-decoration:none;font-size:11px;font-weight:800}.dia-primary-action{background:#fff;color:#17336e}.dia-secondary-action{border:1px solid #ffffff65;color:#fff;background:#ffffff0d}.dia-hero-orbit{width:220px;height:190px;flex:0 0 220px;position:relative;display:grid;place-items:center}.dia-orbit-ring{position:absolute;border:1px solid #ffffff30;border-radius:50%;transform:rotate(-25deg)}.dia-ring-one{width:185px;height:110px}.dia-ring-two{width:130px;height:180px;transform:rotate(50deg)}.dia-orbit-core{width:73px;height:73px;border-radius:23px;display:grid;place-items:center;background:linear-gradient(140deg,#2056ff,#7b2cf5);box-shadow:0 0 45px #6b78ff75;font:700 43px Georgia,serif;position:relative}.dia-orbit-core span{position:absolute;font:14px sans-serif;right:-5px;top:-5px;color:#8eeaff}.dia-orbit-dot{position:absolute;width:9px;height:9px;border-radius:50%;background:#13d8ff;box-shadow:0 0 15px #13d8ff}.dia-dot-one{top:18px;left:60px}.dia-dot-two{right:12px;top:77px;background:#f03cff;box-shadow:0 0 15px #f03cff}.dia-dot-three{bottom:15px;left:82px;background:#fff}
        .dia-ask-panel{margin-top:17px;padding:19px;border:1px solid #e1e7f1;border-radius:15px;background:#fff;box-shadow:0 8px 25px #152b5c08}.dia-ask-heading{display:flex;align-items:center;gap:10px;margin-bottom:14px}.dia-ask-icon{width:35px;height:35px;display:grid;place-items:center;border-radius:11px;background:#edf2ff;color:#2859d7;font-size:18px}.dia-ask-heading h2{font-size:13px;margin:0}.dia-ask-heading p{font-size:10px;color:#77839b;margin:4px 0 0}.dia-live-label{margin-left:auto;font-size:8px;letter-spacing:.12em;font-weight:800;color:#2859d7;background:#edf2ff;padding:6px 8px;border-radius:99px}.dia-ask-form{border:1px solid #dfe5f0;border-radius:11px;padding:10px 11px}.dia-ask-form textarea{width:100%;min-height:52px;resize:vertical;border:0;outline:0;background:transparent;color:#14203b;font:12px/1.6 inherit}.dia-ask-form textarea::placeholder{color:#929db1}.dia-ask-form>div{display:flex;align-items:center;justify-content:space-between;gap:10px}.dia-ask-form small{font-size:9px;color:#8994a8}.dia-ask-form button{border:0;border-radius:8px;padding:9px 13px;background:#2056ff;color:#fff;font-size:10px;font-weight:800;cursor:pointer}.dia-ask-form button:disabled{opacity:.45;cursor:not-allowed}.dia-inline-error{font-size:11px;color:#b42318;margin:10px 0 0}.dia-answer{margin-top:14px;padding:14px;border-radius:10px;background:#f5f7fc;border-left:3px solid #2056ff}.dia-answer>b{font-size:11px}.dia-answer p{font-size:12px;line-height:1.75;color:#394866;white-space:pre-wrap;margin:8px 0}.dia-answer a{font-size:10px;color:#2056ff;text-decoration:none;font-weight:700}
        .dia-section-block{margin-top:31px}.dia-section-heading{display:flex;align-items:end;justify-content:space-between;gap:15px;margin-bottom:14px}.dia-section-heading h2{font:500 23px Georgia,serif;letter-spacing:-.03em;margin:7px 0 5px}.dia-section-heading p:not(.dia-workspace-eyebrow){font-size:10px;color:#75819a;margin:0;line-height:1.6}.dia-section-heading>a{font-size:10px;font-weight:800;color:#2056ff;text-decoration:none;white-space:nowrap}.dia-field-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.dia-field-card{min-width:0;display:flex;flex-direction:column;position:relative;padding:17px;border:1px solid #e1e6ef;border-radius:13px;background:#fff;text-decoration:none;transition:transform .18s,border-color .18s,box-shadow .18s}.dia-field-card:hover{transform:translateY(-2px);border-color:#b7c8fa;box-shadow:0 12px 25px #1e3a7210}.dia-field-icon{width:36px;height:36px;display:grid;place-items:center;border-radius:11px;background:#edf2ff;color:#2859d7;font-size:18px}.dia-field-tag{position:absolute;right:14px;top:17px;color:#7886a0;font-size:8px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.dia-field-card h3{font-size:13px;margin:15px 0 6px}.dia-field-card p{min-height:40px;font-size:10px;line-height:1.6;color:#75819a;margin:0 0 12px}.dia-card-link{font-size:10px;color:#2056ff;font-weight:800;margin-top:auto}
        .dia-tools-section{padding:20px;border:1px solid #e1e6ef;border-radius:15px;background:#fff}.dia-capability-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:17px 0}.dia-capability-summary>div{padding:12px;border-radius:10px;background:#f5f7fc;display:grid;gap:4px}.dia-capability-summary b{font-size:20px;color:#14203b}.dia-capability-summary span{font-size:9px;color:#78849b}.dia-capability-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.dia-capability-list article{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:12px;border:1px solid #e9edf4;border-radius:10px}.dia-capability-list article>div{min-width:0}.dia-capability-list article>div>span{display:block;font-size:8px;color:#8b96aa;margin-bottom:4px}.dia-capability-list article b{font-size:10px}.dia-capability-list article p{font-size:9px;color:#7b879b;line-height:1.5;margin:5px 0 0}.dia-status-pill{flex:0 0 auto;padding:5px 7px;border-radius:99px;font-size:8px;font-weight:800;max-width:140px;text-align:center}.dia-status-verified{background:#e7f7ef;color:#16734b}.dia-status-implemented{background:#fff4dc;color:#946200}.dia-status-planned{background:#edf0f5;color:#657188}.dia-empty-search{font-size:11px;color:#77839b}
        .dia-roadmap-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.dia-roadmap-grid article{padding:15px;border:1px dashed #cfd7e6;border-radius:12px;background:#f9faff}.dia-roadmap-grid article>span{font-size:8px;font-weight:850;letter-spacing:.1em;color:#7b63cb}.dia-roadmap-grid h3{font-size:12px;margin:9px 0 5px}.dia-roadmap-grid p{font-size:9px;line-height:1.6;color:#78849b;margin:0}.dia-workspace-footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:30px;padding:18px 0;border-top:1px solid #e1e6ef;color:#8994a8;font-size:9px}
        .dia-workspace-loading,.dia-workspace-gate{min-height:100vh;display:grid;place-items:center;padding:24px;background:#f4f6fb;color:#14203b}.dia-gate-card{width:min(440px,100%);padding:32px;border:1px solid #e1e6ef;border-radius:18px;background:#fff;box-shadow:0 18px 60px #13264a12}.dia-gate-card .dia-workspace-brand{padding:0 0 30px;color:#14203b}.dia-gate-card h1{font:500 31px Georgia,serif;margin:12px 0}.dia-gate-card>p:not(.dia-workspace-eyebrow){font-size:12px;line-height:1.8;color:#6f7d96;margin-bottom:22px}.dia-back-link{display:block;margin-top:17px;color:#63708a;font-size:10px;text-decoration:none}
        @media(max-width:1100px){.dia-workspace-sidebar{width:218px;flex-basis:218px}.dia-workspace-shell.sidebar-collapsed .dia-workspace-sidebar{width:76px;flex-basis:76px}.dia-field-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dia-workspace-main{padding-left:23px;padding-right:23px}}
        @media(max-width:760px){.dia-workspace-shell{display:block}.dia-workspace-sidebar,.dia-workspace-shell.sidebar-collapsed .dia-workspace-sidebar{position:relative;width:100%;flex-basis:auto;height:auto;min-height:0;padding:13px;border-right:0;border-bottom:1px solid #dfe5f0}.dia-workspace-sidebar .dia-workspace-brand{padding:0 5px 12px}.dia-workspace-shell.sidebar-collapsed .dia-workspace-brand b,.dia-workspace-shell.sidebar-collapsed .dia-sidebar-caption,.dia-workspace-shell.sidebar-collapsed .dia-nav-label,.dia-workspace-shell.sidebar-collapsed .dia-user-chip>div,.dia-workspace-shell.sidebar-collapsed .dia-sidebar-bottom button{display:initial}.dia-workspace-shell.sidebar-collapsed .dia-workspace-brand{justify-content:flex-start}.dia-workspace-shell.sidebar-collapsed .dia-workspace-sidebar nav a{justify-content:flex-start}.dia-workspace-sidebar nav{display:flex;overflow-x:auto;padding-bottom:3px}.dia-workspace-sidebar nav a{flex:0 0 auto;padding:9px 10px}.dia-sidebar-bottom{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:10px}.dia-user-chip{min-width:0}.dia-sidebar-bottom button{width:auto}.dia-workspace-main{padding:0 14px 25px}.dia-workspace-topbar{padding:15px 0;align-items:flex-start;flex-direction:column}.dia-topbar-actions{width:100%;gap:10px}.dia-workspace-search{width:auto;flex:1}.dia-workspace-hero{padding:25px 21px}.dia-hero-orbit{display:none}.dia-field-grid{grid-template-columns:1fr 1fr}.dia-product-access-grid{grid-template-columns:1fr}.dia-capability-list{grid-template-columns:1fr}.dia-roadmap-grid{grid-template-columns:1fr}.dia-section-heading{align-items:flex-start;flex-direction:column}.dia-section-heading>a{white-space:normal}}
        @media(max-width:420px){.dia-field-grid{grid-template-columns:1fr}.dia-capability-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.dia-ask-form>div{align-items:flex-start;flex-direction:column}.dia-ask-form button{align-self:flex-end}}
        @media(prefers-reduced-motion:reduce){.dia-field-card{transition:none}}

        /* Green Dia workspace — task-first, calm, and consistent with the public site */
        body{background:#f6f8f2;color:#172b20}
        .dia-workspace-shell{background:#f6f8f2;color:#172b20}
        .dia-workspace-sidebar{background:#123f2d;color:#edf5eb}
        .dia-workspace-brand>span{background:#75a96f!important;box-shadow:none!important;color:#123f2d!important}
        .dia-workspace-sidebar nav a{color:#c5d8c8}
        .dia-workspace-sidebar nav a>span{color:#a9c9a7}
        .dia-workspace-sidebar nav a:hover,.dia-workspace-sidebar nav a.active{background:#205b40;color:#fff}
        .dia-workspace-sidebar nav a.active{box-shadow:inset 3px 0 #c3df9c}
        .dia-user-chip>span{background:#2c6949;color:#eff8e9}
        .dia-sidebar-bottom{border-color:#ffffff25}
        .dia-sidebar-bottom button{color:#c4d9c7}
        .dia-workspace-main{max-width:1600px}
        .dia-workspace-topbar{border-color:#e0e8dc}
        .dia-workspace-topbar h1{color:#172b20}
        .dia-workspace-eyebrow{color:#64836a}
        .dia-workspace-search{border-color:#dce6da;background:#fff}
        .dia-avatar{background:#dcebd5;color:#205b40}
        .dia-workspace-hero{background:radial-gradient(circle at 83% 12%,#b9d99a55,transparent 31%),linear-gradient(112deg,#123f2d,#1d6042 65%,#2c7550);box-shadow:0 18px 42px #1c503015}
        .dia-workspace-hero .dia-workspace-eyebrow{color:#c3df9c}
        .dia-workspace-hero h2 em{color:#c3df9c}
        .dia-primary-action{background:#c7e3a8;color:#153e2c}
        .dia-primary-action:hover{background:#d7edbd}
        .dia-secondary-action{border-color:#ffffff70}
        .dia-orbit-core{background:#c5e3a5;color:#17472f;box-shadow:none}
        .dia-orbit-dot{background:#d7efb8;box-shadow:none}
        .dia-dot-two{background:#fff}
        .dia-ask-panel,.dia-tools-section{border-color:#e0e8dc;box-shadow:0 8px 25px #284b2b08}
        .dia-ask-icon{background:#e8f1e3;color:#286644}
        .dia-live-label{color:#286644;background:#e8f1e3}
        .dia-ask-form{border-color:#dce6da}
        .dia-ask-form textarea{font:12px/1.6 inherit}
        .dia-ask-form button{background:#176b45}
        .dia-ask-form button:hover{background:#0e4d34}
        .dia-answer{background:#f2f7ee;border-left-color:#4f8a55}
        .dia-answer a,.dia-section-heading>a{color:#176b45}
        .dia-section-heading h2{color:#172b20}
        .dia-field-card{border-color:#e0e8dc;box-shadow:none}
        .dia-field-card:hover{border-color:#a9c6a4;box-shadow:0 12px 25px #214b2b0d}
        .dia-field-icon{background:#e8f1e3;color:#286644}
        .dia-card-link{color:#176b45}
        .dia-capability-summary>div{background:#f2f6ee}
        .dia-capability-summary b{color:#172b20}
        .dia-status-verified{background:#e4f2df;color:#286644}
        .dia-roadmap-grid article{border-color:#d5e2d1;background:#fbfcf9}
        .dia-roadmap-grid article>span{color:#56845a}
        .dia-workspace-footer{border-color:#e0e8dc}
        .dia-quick-prompts{display:flex;gap:7px;flex-wrap:wrap;margin-top:11px}
        .dia-quick-prompts button{border:1px solid #dce6da;border-radius:999px;padding:8px 11px;background:#f8faf5;color:#52705a;font-size:9px;font-weight:650;cursor:pointer}
        .dia-quick-prompts button:hover{border-color:#91b58d;background:#eef5e9;color:#205b40}
        .dia-quick-prompts button span{margin-left:5px;color:#56845a}
        .dia-workspace-loading,.dia-workspace-gate{background:#f6f8f2;color:#172b20}
        .dia-gate-card{border-color:#e0e8dc;box-shadow:0 18px 60px #214b2b0d}
        .dia-gate-card .dia-workspace-brand{color:#172b20}
        .dia-gate-card .dia-workspace-brand>span{background:#176b45!important;color:#fff!important}
        .dia-gate-card .dia-primary-action{background:#176b45;color:#fff}
        .dia-back-link{color:#64836a}
        @media(max-width:760px){.dia-workspace-sidebar{background:#123f2d}.dia-workspace-sidebar nav{scrollbar-width:thin}.dia-workspace-main{padding-left:14px;padding-right:14px}}
      `}</style>
    </main>
  );
}
