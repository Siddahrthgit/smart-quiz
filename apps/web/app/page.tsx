'use client';

import Link from 'next/link';
import { useState } from 'react';

const collections = [
  { title: 'Study & learning', detail: 'Notes, guides, practice packs', href: '/shop?category=Study%20%26%20learning' },
  { title: 'Engineering', detail: 'Drawings and project documents', href: '/shop?category=Engineering' },
  { title: 'Research & writing', detail: 'Reports, references and documents', href: '/shop?category=Research%20%26%20writing' },
  { title: 'Digital products', detail: 'Websites, apps and dashboards', href: '/shop?category=Digital%20development' },
];

export default function HomePage() {
  const [goal, setGoal] = useState('');

  return (
    <main className="home">
      <header className="nav">
        <Link className="brand" href="/" aria-label="Dia4AI home"><span className="mark">d</span><span><b>Dia4AI</b><small>Your AI. Your work. Your way.</small></span></Link>
        <nav aria-label="Main navigation">
          <Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link><Link href="/dia">Ask Dia</Link><Link href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><i /> ONE PLACE TO TURN NEEDS INTO RESULTS</div>
        <h1>What do you want<br /><em>to get done?</em></h1>
        <p className="intro">Explore AI apps, tools and ready-made digital products for engineering, business, education, research, software and design, or tell Dia what you want to build. See what is included, understand the cost, and agree on the plan before you pay.</p>
        <div className="paths">
          <article className="path path-shop">
            <div className="path-top"><span className="path-icon">◇</span><span className="path-number">01 / READY-MADE</span></div>
            <h2>Explore Our Collection</h2>
            <p>Browse useful products and resources. Preview the actual contents, check deliverables and see the price before ordering.</p>
            <Link className="action primary" href="/shop">Explore the collection <span>↗</span></Link>
          </article>
          <article className="path path-build">
            <div className="path-top"><span className="path-icon">✳</span><span className="path-number">02 / YOUR IDEA</span></div>
            <h2>Have an Idea? Build It.</h2>
            <p>Describe your goal. Dia helps break it into the products, work, budget and practical steps needed to move forward.</p>
            <Link className="action secondary" href="/build">Build a plan with Dia <span>↗</span></Link>
          </article>
        </div>
        <div className="hero-note"><span>✦</span> Clear scope. Transparent pricing. Your decision before payment.</div>
      </section>

      <section className="collections" aria-labelledby="ai-apps-heading">
        <div className="section-head"><div><div className="eyebrow">AI APPS FOR REAL WORK</div><h2 id="ai-apps-heading">Tools for <em>the work you do.</em></h2></div></div>
        <p style={{maxWidth:'760px',color:'#aaa093',fontSize:'13px',lineHeight:1.8,margin:'-8px 0 24px'}}>Discover practical AI tools and apps for AI engineering, business operations, education and learning, research and writing, software development, data and analytics, presentations, automation and creative work.</p>
        <div className="collection-grid">
          {[
            ['AI engineering tools','Engineering, BIM, CAD, QA/QC and project workflows'],
            ['Business AI tools','Planning, tenders, finance, proposals and operations'],
            ['Education & research AI','Study, exam preparation, research and writing'],
            ['Software & creative AI','Apps, dashboards, coding, presentations and design'],
          ].map(([title, detail], index) => <Link href="/shop" className="collection" key={title}><span>0{index + 1}</span><div><b>{title}</b><small>{detail}</small></div><i>↗</i></Link>)}
        </div>
      </section>

      <section className="collections">
        <div className="section-head"><div><div className="eyebrow">START WITH A FIELD</div><h2>What kind of work<br /><em>are you planning?</em></h2></div><Link href="/shop">View all products ↗</Link></div>
        <div className="collection-grid">
          {collections.map((item, index) => <Link href={item.href} className="collection" key={item.title}><span>0{index + 1}</span><div><b>{item.title}</b><small>{item.detail}</small></div><i>↗</i></Link>)}
        </div>
      </section>

      <section className="planner">
        <div className="planner-copy"><div className="eyebrow">NOT SURE WHERE TO START?</div><h2>Tell Dia the outcome.<br /><em>Not the tool.</em></h2><p>Explain the problem in your own words. Dia can help clarify the goal and point you toward relevant available products or a custom scope.</p><Link className="text-link" href="/dia">Talk to Dia ↗</Link></div>
        <form className="goal-box" onSubmit={(event) => { event.preventDefault(); if (goal.trim()) window.location.href = '/build?goal=' + encodeURIComponent(goal.trim()); }}>
          <label htmlFor="goal">What would you like to accomplish?</label>
          <textarea id="goal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="For example: I need a complete construction tender document package…" rows={4} maxLength={1200} />
          <button type="submit" disabled={!goal.trim()}>Plan this with Dia <span>↗</span></button>
          <small>No payment is requested to describe your idea.</small>
        </form>
      </section>

      <section className="steps">
        <div className="eyebrow">A CLEAR WAY FORWARD</div><h2>Understand it. Price it. <em>Then decide.</em></h2>
        <div className="step-grid">
          <article><b>01</b><h3>Choose or describe</h3><p>Start with a collection item or explain the result you want.</p></article>
          <article><b>02</b><h3>Review the plan</h3><p>Check the scope, deliverables, available samples, limitations and estimated total.</p></article>
          <article><b>03</b><h3>Approve before paying</h3><p>Proceed only after the final scope, price, timing and payment terms are clear.</p></article>
        </div>
      </section>

      <footer className="footer"><Link className="brand" href="/"><span className="mark">d</span><span><b>Dia4AI</b><small>One AI. Every Possibility.</small></span></Link><div><Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link><Link href="/support">Support</Link><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/legal#refund">Refunds</Link></div><small>Dia4AI Pro: NPR 500 / 30 days. Access and usage depend on currently released capabilities and fair-use limits.</small></footer>

      <style jsx>{`
        :global(*){box-sizing:border-box}:global(body){margin:0;background:#0d0b09;color:#f3eee6;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .home{min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#282016 0,transparent 46%),#0d0b09;color:#f3eee6;overflow:hidden}a{color:inherit;text-decoration:none}
        .nav{max-width:1180px;margin:auto;padding:18px 26px;min-height:78px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff16;gap:20px}.brand{display:flex;align-items:center;gap:11px}.brand>span:last-child{display:grid;gap:3px}.brand b{font-size:16px}.brand small{font-size:10px;color:#a79c8d}.mark{width:39px;height:39px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(145deg,#e1d0b2,#9b805b);color:#17120c;font:700 25px Georgia,serif}.nav nav{display:flex;gap:27px;align-items:center;color:#c1b6a5;font-size:12px}.nav nav a:last-child{border:1px solid #5b4b37;padding:10px 15px;border-radius:999px}
        .hero{max-width:1120px;margin:auto;padding:88px 26px 62px;text-align:center}.eyebrow{font-size:10px;font-weight:800;letter-spacing:2px;color:#cbb995}.eyebrow i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#b6c49a;margin-right:9px;box-shadow:0 0 12px #b6c49a88}.hero h1{font:400 clamp(48px,7vw,78px)/.99 Georgia,serif;letter-spacing:-3px;margin:25px 0 18px}.hero h1 em,.section-head h2 em,.planner h2 em,.steps h2 em{color:#cbb995;font-style:normal}.intro{max-width:670px;margin:0 auto;color:#b1a89b;font-size:15px;line-height:1.85}
        .paths{display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:920px;margin:48px auto 0;text-align:left}.path{padding:28px;border:1px solid #514332;border-radius:20px;background:linear-gradient(145deg,#211b14,#15120e);min-height:270px;display:flex;flex-direction:column}.path-build{background:linear-gradient(145deg,#252019,#17130e);border-color:#8b7554}.path-top{display:flex;align-items:center;justify-content:space-between}.path-icon{width:44px;height:44px;border-radius:14px;background:#413426;color:#e2cba3;display:grid;place-items:center;font-size:24px}.path-number{font-size:9px;letter-spacing:1.5px;color:#9b907f}.path h2{font:400 29px Georgia,serif;margin:25px 0 10px}.path p{color:#aaa093;font-size:12px;line-height:1.8;margin:0 0 24px;max-width:390px}.action{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:13px 16px;border-radius:10px;font-size:12px;font-weight:750}.action span{font-size:17px}.primary{background:#d6c3a0;color:#1a150e}.secondary{border:1px solid #7b684b;color:#e0cfb2;background:#2b2218}.hero-note{margin-top:27px;color:#9d9385;font-size:11px}.hero-note span{color:#d6bd91;margin-right:8px}
        .collections{max-width:1120px;margin:auto;padding:58px 26px 82px;border-top:1px solid #ffffff12}.section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:25px}.section-head h2,.planner h2,.steps h2{font:400 clamp(31px,4vw,45px)/1.1 Georgia,serif;letter-spacing:-1px;margin:13px 0 0}.section-head>a,.text-link{font-size:12px;color:#d7c39f}.collection-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:11px}.collection{display:flex;align-items:center;gap:13px;padding:17px 14px;border:1px solid #3a3024;border-radius:13px;background:#17130f}.collection>span{font-size:10px;color:#a78e67}.collection div{display:grid;gap:5px;min-width:0;flex:1}.collection b{font-size:12px}.collection small{font-size:10px;color:#958a7c;line-height:1.4}.collection i{font-style:normal;color:#cbb995}
        .planner{max-width:1120px;margin:0 auto 80px;padding:42px 26px;border:1px solid #514332;border-radius:20px;background:linear-gradient(110deg,#211b14,#15120e);display:grid;grid-template-columns:1fr 1fr;gap:45px;align-items:center}.planner-copy>p{max-width:430px;color:#aaa093;font-size:13px;line-height:1.8;margin:18px 0}.goal-box{padding:19px;border:1px solid #4c402f;border-radius:15px;background:#100e0b;display:grid;gap:12px}.goal-box label{font-size:12px;font-weight:700;color:#e1d4c1}.goal-box textarea{resize:vertical;min-height:100px;padding:12px;border:1px solid #3a3024;border-radius:9px;background:#17130f;color:#f3eee6;font:13px/1.7 inherit;outline:none}.goal-box textarea:focus{border-color:#a88d62}.goal-box button{border:0;border-radius:9px;background:#d6c3a0;color:#1a150e;padding:13px;font-weight:800;font-size:12px;cursor:pointer}.goal-box button:disabled{opacity:.45;cursor:not-allowed}.goal-box small{font-size:10px;color:#8e8477}
        .steps{max-width:1120px;margin:auto;padding:0 26px 80px}.steps h2{margin-bottom:28px}.step-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.step-grid article{padding:20px;border:1px solid #393025;border-radius:14px;background:#15120e}.step-grid b{font-size:11px;color:#cbb995}.step-grid h3{font:400 19px Georgia,serif;margin:17px 0 8px}.step-grid p{font-size:11px;line-height:1.7;color:#a69b8d;margin:0}
        .footer{max-width:1120px;margin:auto;padding:25px 26px 35px;border-top:1px solid #ffffff16;display:grid;grid-template-columns:1fr auto;gap:18px;align-items:center}.footer>div{display:flex;gap:19px;flex-wrap:wrap;color:#b8ac9b;font-size:11px}.footer>small{grid-column:1/-1;color:#81786d;font-size:10px}
        @media(max-width:760px){.nav{padding:14px 18px}.nav nav{gap:13px;font-size:10px}.hero{padding:65px 18px 45px}.hero h1{letter-spacing:-2px}.paths{grid-template-columns:1fr;margin-top:34px}.path{min-height:245px;padding:22px}.collections{padding:45px 18px 60px}.collection-grid{grid-template-columns:1fr 1fr}.planner{margin:0 14px 60px;padding:24px 18px;grid-template-columns:1fr;gap:25px}.steps{padding:0 18px 60px}.step-grid{grid-template-columns:1fr}.footer{padding:24px 18px;grid-template-columns:1fr}.footer>small{grid-column:auto}}
        @media(max-width:480px){.nav nav a:first-child{display:none}.collection-grid{grid-template-columns:1fr}.section-head{align-items:flex-start;flex-direction:column}.hero h1{font-size:49px}}
      `}</style>
    </main>
  );
}
