'use client';

import Link from 'next/link';
import { useState } from 'react';

const collections = [
  { number: '01', title: 'Study & learning', detail: 'Notes, study packs and practice resources', href: '/shop?category=Study%20%26%20learning', icon: '▤' },
  { number: '02', title: 'Engineering', detail: 'Drawings, calculations and project documents', href: '/shop?category=Engineering', icon: '⌁' },
  { number: '03', title: 'Research & writing', detail: 'Reports, references and professional documents', href: '/shop?category=Research%20%26%20writing', icon: '≡' },
  { number: '04', title: 'Digital development', detail: 'Websites, apps and business tools', href: '/shop?category=Digital%20development', icon: '</>' },
];

export default function HomePage() {
  const [goal, setGoal] = useState('');
  const [query, setQuery] = useState('');

  function submitGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (goal.trim()) window.location.assign('/build?goal=' + encodeURIComponent(goal.trim()));
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim()) window.location.assign('/shop?q=' + encodeURIComponent(query.trim()));
    else window.location.assign('/shop');
  }

  return (
    <main className="dia-home">
      <header className="site-nav">
        <Link className="brand" href="/" aria-label="Dia4AI home">
          <span className="brand-mark">D</span>
          <span className="brand-name">Dia4AI</span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/shop">Explore Our Collection</Link>
          <Link href="/build">Have an Idea? Build It</Link>
          <a href="#how-it-works">How it works</a>
          <Link href="/support">Support</Link>
        </nav>
        <div className="nav-actions">
          <Link className="sign-in" href="/login">Sign in</Link>
          <Link className="mobile-cta" href="/shop">Explore</Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span /> PRODUCTS AND SOLUTIONS FOR REAL WORK</div>
          <h1>We sell custom<br />projects from <em>$1</em><br />and have everything you need.</h1>
          <p className="hero-description">Find practical products, ready-made resources and custom projects for study, work and everyday needs. Start with a product or tell us what you want built.</p>
          <form className="search-box" onSubmit={submitSearch} role="search">
            <span aria-hidden="true">⌕</span>
            <input aria-label="Search products and solutions" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What are you looking for?" />
            <button type="submit">Search</button>
          </form>
          <div className="hero-actions">
            <Link className="button button-primary" href="/shop">Explore Our Collection <span>→</span></Link>
            <Link className="button button-outline" href="/build">Have an Idea? Build It <span>↗</span></Link>
          </div>
          <p className="hero-footnote"><span>✓</span> Custom project prices start at $1. Final price depends on the agreed scope.</p>
        </div>

        <div className="hero-visual" aria-label="Preview of the Dia4AI product collection">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="floating-note note-top"><span className="note-icon blue">↗</span><span><b>Find a solution</b><small>Start with what you need</small></span></div>
          <div className="workspace-card">
            <div className="workspace-top"><span className="mini-mark">D</span><span>dia4ai.com</span><span className="online-dot" /></div>
            <div className="workspace-content">
              <div className="workspace-kicker">YOUR NEXT STEP STARTS HERE</div>
              <h2>One place.<br /><em>More possibilities.</em></h2>
              <div className="mock-search"><span>⌕</span> Search products, tools or ideas...</div>
              <div className="mock-grid">
                <div><span className="mock-icon study">▤</span><b>Study</b><small>Learn & prepare</small></div>
                <div><span className="mock-icon engineering">⌁</span><b>Engineering</b><small>Plan & build</small></div>
                <div><span className="mock-icon writing">≡</span><b>Research</b><small>Write & explore</small></div>
                <div><span className="mock-icon digital">&lt;/&gt;</span><b>Digital</b><small>Create & develop</small></div>
              </div>
              <div className="workspace-bottom"><span /> Real products. Clear deliverables. Your choice.</div>
            </div>
          </div>
          <div className="floating-note note-bottom"><span className="note-icon violet">✳</span><span><b>Build your own</b><small>Turn an idea into a plan</small></span></div>
        </div>
      </section>

      <section className="collection-section" id="collection">
        <div className="section-heading">
          <div><div className="eyebrow">EXPLORE BY CATEGORY</div><h2>Find the right place<br /><em>to get started.</em></h2></div>
          <Link href="/shop" className="view-all">View the collection <span>→</span></Link>
        </div>
        <div className="category-grid">
          {collections.map((item) => (
            <Link className="category-card" href={item.href} key={item.number}>
              <div className="category-top"><span className="category-icon">{item.icon}</span><span className="category-number">{item.number}</span></div>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
              <span className="category-link">Explore <b>↗</b></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="how-intro"><div className="eyebrow">SIMPLE AND TRANSPARENT</div><h2>Know what you’re getting<br /><em>before you commit.</em></h2><p>Whether you choose a ready-made product or bring a new idea, the next steps should be clear.</p></div>
        <div className="how-steps">
          <article><span>01</span><div><h3>Explore or explain</h3><p>Choose an available product or describe the result you want.</p></div></article>
          <article><span>02</span><div><h3>Review the details</h3><p>Understand the deliverables, samples, limitations, timing and total price.</p></div></article>
          <article><span>03</span><div><h3>Decide when ready</h3><p>Approve the agreed scope and payment terms before work or purchase proceeds.</p></div></article>
        </div>
      </section>

      <section className="build-section">
        <div className="build-copy"><div className="eyebrow">HAVE SOMETHING IN MIND?</div><h2>Start with your idea.<br /><em>We’ll work out the plan.</em></h2><p>You don’t need to know which tool or technology to ask for. Describe the outcome you want, and start a conversation about a practical solution.</p></div>
        <form className="idea-form" onSubmit={submitGoal}>
          <label htmlFor="idea">What would you like to get done?</label>
          <textarea id="idea" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="Describe your idea or the problem you want to solve..." rows={4} maxLength={1200} />
          <button type="submit" disabled={!goal.trim()}>Have an Idea? Build It <span>↗</span></button>
          <small>No payment is requested just to describe your idea.</small>
        </form>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <Link className="brand" href="/"><span className="brand-mark">D</span><span className="brand-name">Dia4AI</span></Link>
          <p>Your AI. Your work. Your way.</p>
          <div className="footer-links"><Link href="/shop">Collection</Link><Link href="/build">Build an idea</Link><Link href="/support">Support</Link><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/legal#refund">Refunds</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Dia4AI</span><span>Product availability and terms are shown before checkout.</span></div>
      </footer>

      <style jsx>{`
        :global(*){box-sizing:border-box}
        :global(html){scroll-behavior:smooth}
        :global(body){margin:0;background:#fff;color:#101d3b;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .dia-home{--ink:#101d3b;--muted:#63708a;--blue:#2056ff;--line:#e5eaf3;--pale:#f5f8ff;min-height:100vh;background:#fff;color:var(--ink);overflow:hidden}
        a{color:inherit;text-decoration:none}
        .site-nav{max-width:1240px;margin:auto;min-height:82px;padding:15px 30px;display:flex;align-items:center;justify-content:space-between;gap:28px;border-bottom:1px solid #edf0f5}
        .brand{display:inline-flex;align-items:center;gap:10px;flex-shrink:0}.brand-mark{width:39px;height:39px;display:grid;place-items:center;border-radius:11px;background:var(--blue);color:#fff;font-size:25px;font-weight:850;letter-spacing:-2px}.brand-name{font-size:19px;font-weight:800;letter-spacing:-.7px}
        .site-nav nav{display:flex;align-items:center;gap:clamp(15px,2.4vw,32px);font-size:12px;font-weight:650;color:#35425e}.site-nav nav a:hover,.footer-links a:hover{color:var(--blue)}
        .nav-actions{display:flex;align-items:center;gap:10px}.sign-in,.mobile-cta{padding:11px 17px;border-radius:10px;font-size:12px;font-weight:750}.sign-in{border:1px solid #dce4f2}.mobile-cta{display:none;background:var(--blue);color:#fff}
        .hero{max-width:1240px;margin:auto;padding:76px 30px 70px;display:grid;grid-template-columns:1fr 1fr;gap:34px;align-items:center;min-height:590px}
        .hero-copy{position:relative;z-index:2}.eyebrow{font-size:10px;letter-spacing:1.7px;font-weight:800;color:#55709f}.eyebrow>span{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--blue);margin-right:9px}
        .hero h1{margin:24px 0 20px;font-size:clamp(46px,5.4vw,70px);line-height:1.04;letter-spacing:-3.5px;font-weight:820;color:var(--ink)}.hero h1 em,.section-heading h2 em,.how-intro h2 em,.build-copy h2 em{font-style:normal;color:var(--blue)}
        .hero-description{max-width:520px;margin:0;color:var(--muted);font-size:15px;line-height:1.8}
        .search-box{display:flex;align-items:center;gap:11px;max-width:510px;margin-top:27px;padding:6px 7px 6px 15px;border:1px solid #dce4f2;border-radius:13px;background:#fff;box-shadow:0 8px 25px #183a7510}.search-box>span{font-size:24px;color:#71809c}.search-box input{min-width:0;flex:1;border:0;outline:0;color:var(--ink);font:13px inherit}.search-box input::placeholder{color:#8995aa}.search-box button{border:0;border-radius:9px;background:var(--blue);color:#fff;padding:12px 18px;font-size:12px;font-weight:750;cursor:pointer}
        .hero-actions{display:flex;flex-wrap:wrap;gap:11px;margin-top:21px}.button{display:inline-flex;align-items:center;justify-content:center;gap:17px;min-height:47px;padding:0 17px;border-radius:10px;font-size:12px;font-weight:750}.button span{font-size:17px}.button-primary{background:var(--blue);color:#fff;box-shadow:0 8px 18px #2056ff25}.button-outline{border:1px solid #cbd7ed;background:#fff;color:var(--ink)}.button:hover,.search-box button:hover,.idea-form button:not(:disabled):hover{transform:translateY(-1px)}
        .hero-footnote{margin:20px 0 0;color:#66738a;font-size:11px}.hero-footnote span{color:#16865b;font-weight:900;margin-right:7px}
        .hero-visual{position:relative;min-height:450px;display:grid;place-items:center}.visual-orbit{position:absolute;border-radius:50%;pointer-events:none}.orbit-one{width:420px;height:420px;background:#f1f6ff;right:2%;top:0}.orbit-two{width:320px;height:320px;border:1px solid #dce8ff;right:13%;top:49px}
        .workspace-card{position:relative;z-index:1;width:min(100%,490px);border:1px solid #dce5f4;border-radius:19px;background:#fff;box-shadow:0 28px 75px #17376c1c;transform:rotate(-2deg);overflow:hidden}.workspace-top{height:49px;padding:0 17px;display:flex;align-items:center;gap:9px;border-bottom:1px solid #edf1f7;color:#8793a9;font-size:10px}.mini-mark{width:23px;height:23px;display:grid;place-items:center;border-radius:7px;background:var(--blue);color:#fff;font-size:14px;font-weight:850}.online-dot{width:7px;height:7px;border-radius:50%;background:#21b77a;margin-left:auto}
        .workspace-content{padding:27px 27px 22px}.workspace-kicker{font-size:9px;letter-spacing:1.5px;font-weight:800;color:#7a8aaa}.workspace-content h2{margin:12px 0 19px;font-size:31px;line-height:1.12;letter-spacing:-1.2px}.workspace-content h2 em{font-style:normal;color:var(--blue)}.mock-search{display:flex;align-items:center;gap:10px;padding:12px 13px;border:1px solid #e2e9f4;border-radius:9px;color:#8995a9;font-size:10px}.mock-search span{font-size:17px}
        .mock-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:17px}.mock-grid>div{min-height:105px;padding:13px 9px;border:1px solid #e9eef7;border-radius:10px;background:#fbfcff;display:flex;flex-direction:column;gap:7px}.mock-grid b{font-size:10px}.mock-grid small{font-size:8px;color:#8793a9}.mock-icon{width:29px;height:29px;display:grid;place-items:center;border-radius:8px;font-size:15px;font-weight:800}.study{background:#eaf1ff;color:#2056ff}.engineering{background:#e7f7f1;color:#15966a}.writing{background:#f0edff;color:#7559dc}.digital{background:#e6f6fb;color:#1486a5}.workspace-bottom{margin-top:18px;padding-top:14px;border-top:1px solid #edf1f7;color:#75829a;font-size:9px}.workspace-bottom span{display:inline-block;width:6px;height:6px;border-radius:50%;background:#1eae78;margin-right:7px}
        .floating-note{position:absolute;z-index:2;display:flex;align-items:center;gap:10px;padding:12px 15px;border:1px solid #e2e9f4;border-radius:13px;background:#fff;box-shadow:0 12px 35px #17376c18}.floating-note b,.floating-note small{display:block}.floating-note b{font-size:10px}.floating-note small{margin-top:4px;color:#7d8aa1;font-size:8px}.note-icon{width:31px;height:31px;display:grid;place-items:center;border-radius:9px;font-size:17px;font-weight:800}.note-icon.blue{background:#eaf1ff;color:#2056ff}.note-icon.violet{background:#f0edff;color:#7559dc}.note-top{top:38px;left:-5px}.note-bottom{right:-2px;bottom:35px}
        .collection-section{max-width:1240px;margin:auto;padding:57px 30px 76px;border-top:1px solid #edf0f5}.section-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:25px}.section-heading h2,.how-intro h2,.build-copy h2{margin:13px 0 0;font-size:clamp(30px,3.6vw,43px);line-height:1.12;letter-spacing:-1.6px}.view-all{color:var(--blue);font-size:12px;font-weight:750}.view-all span{margin-left:7px;font-size:16px}
        .category-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}.category-card{min-height:188px;padding:19px;border:1px solid #e5eaf3;border-radius:14px;background:#fff;box-shadow:0 5px 18px #1b3c7410;transition:transform .2s ease,border-color .2s ease}.category-card:hover{transform:translateY(-3px);border-color:#b9cbf3}.category-top{display:flex;align-items:center;justify-content:space-between}.category-icon{width:39px;height:39px;display:grid;place-items:center;border-radius:11px;background:#eef3ff;color:var(--blue);font-size:17px;font-weight:800}.category-number{color:#a1acc0;font-size:10px}.category-card h3{margin:17px 0 6px;font-size:14px;letter-spacing:-.2px}.category-card p{min-height:34px;margin:0;color:#78859a;font-size:10px;line-height:1.6}.category-link{display:flex;justify-content:space-between;margin-top:14px;color:var(--blue);font-size:10px;font-weight:750}.category-link b{font-size:15px}
        .how-section{max-width:1180px;margin:0 auto 76px;padding:43px 35px;display:grid;grid-template-columns:.9fr 1.1fr;gap:65px;align-items:center;border:1px solid #e6ecf6;border-radius:20px;background:#f7f9fe}.how-intro>p,.build-copy>p{max-width:410px;color:#68758c;font-size:12px;line-height:1.8}.how-steps{display:grid;gap:0}.how-steps article{display:flex;gap:17px;padding:16px 0;border-bottom:1px solid #e4eaf4}.how-steps article:last-child{border-bottom:0}.how-steps article>span{width:33px;height:33px;flex-shrink:0;display:grid;place-items:center;border-radius:9px;background:#e8efff;color:var(--blue);font-size:10px;font-weight:800}.how-steps h3{margin:0 0 5px;font-size:12px}.how-steps p{margin:0;color:#758198;font-size:10px;line-height:1.6}
        .build-section{max-width:1180px;margin:0 auto 80px;padding:42px 35px;border-radius:20px;background:#10234b;color:#fff;display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:center}.build-copy .eyebrow{color:#a9c0ff}.build-copy h2{color:#fff}.build-copy h2 em{color:#8fb0ff}.build-copy>p{color:#c1cbe0}.idea-form{padding:20px;border:1px solid #ffffff25;border-radius:14px;background:#ffffff0b;display:grid;gap:11px}.idea-form label{font-size:11px;font-weight:750}.idea-form textarea{width:100%;resize:vertical;min-height:104px;padding:12px;border:1px solid #ffffff30;border-radius:9px;background:#0d1b39;color:#fff;font:12px/1.6 inherit;outline:none}.idea-form textarea::placeholder{color:#8e9bb6}.idea-form textarea:focus{border-color:#8fb0ff}.idea-form button{border:0;border-radius:9px;background:#fff;color:#15346f;padding:13px;font-size:11px;font-weight:800;cursor:pointer}.idea-form button:disabled{opacity:.5;cursor:not-allowed}.idea-form button span{margin-left:10px}.idea-form small{color:#aebbd5;font-size:9px}
        .site-footer{border-top:1px solid #edf0f5}.footer-main,.footer-bottom{max-width:1180px;margin:auto;padding:25px 30px;display:flex;align-items:center;justify-content:space-between;gap:20px}.footer-main>p{margin:0;color:#77849a;font-size:10px}.footer-links{display:flex;flex-wrap:wrap;gap:17px;color:#5e6b83;font-size:10px}.footer-bottom{padding-top:0;color:#8b96a9;font-size:9px}
        @media(max-width:900px){.site-nav{padding:14px 20px}.site-nav nav{gap:13px;font-size:10px}.hero{padding:58px 22px;gap:10px}.hero h1{font-size:clamp(43px,6vw,60px)}.hero-visual{min-height:390px}.workspace-card{width:95%}.floating-note{transform:scale(.9)}.collection-section{padding:48px 22px 60px}.how-section,.build-section{margin-left:20px;margin-right:20px;padding:28px;gap:28px}.footer-main,.footer-bottom{padding-left:22px;padding-right:22px}}
        @media(max-width:680px){.site-nav{min-height:68px}.site-nav nav{display:none}.mobile-cta{display:inline-flex}.sign-in{padding:10px 12px}.hero{grid-template-columns:1fr;padding:50px 20px 35px}.hero h1{font-size:clamp(45px,12vw,61px);letter-spacing:-2.7px}.hero-description{font-size:13px}.hero-visual{min-height:350px;margin-top:15px}.orbit-one{width:320px;height:320px;right:5%}.orbit-two{width:255px;height:255px;right:15%;top:30px}.workspace-card{width:min(100%,430px)}.workspace-content{padding:20px}.workspace-content h2{font-size:26px}.mock-grid{gap:6px}.mock-grid>div{padding:9px 6px;min-height:93px}.mock-grid b{font-size:9px}.mock-grid small{font-size:7px}.note-top{left:-4px;top:15px}.note-bottom{right:-5px;bottom:15px}.floating-note{padding:9px 11px}.floating-note b{font-size:9px}.floating-note small{font-size:7px}.section-heading{align-items:flex-start;flex-direction:column}.category-grid{grid-template-columns:1fr 1fr}.category-card{padding:15px;min-height:180px}.how-section,.build-section{grid-template-columns:1fr;margin:0 14px 50px;padding:25px 20px}.build-section{gap:24px}.footer-main{align-items:flex-start;flex-direction:column}.footer-main>p{margin-top:-12px}.footer-links{gap:13px}.footer-bottom{align-items:flex-start;flex-direction:column;gap:7px}}
        @media(max-width:390px){.category-grid{grid-template-columns:1fr}.hero-actions{flex-direction:column}.button{width:100%}.search-box{gap:7px;padding-left:10px}.search-box button{padding:11px 12px}.mock-grid{grid-template-columns:repeat(2,1fr)}.hero-visual{min-height:390px}}
        @media(prefers-reduced-motion:reduce){:global(html){scroll-behavior:auto}.category-card,.button{transition:none}}
      `}</style>
    </main>
  );
}
