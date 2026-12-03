'use client';

import Link from 'next/link';
import { useState } from 'react';

const collections = [
  { title: 'Study & learning', detail: 'Apps, notes, guides and exam resources', href: '/shop?category=Study%20%26%20learning' },
  { title: 'Engineering', detail: 'Engineering apps, drawings and QA/QC tools', href: '/shop?category=Engineering' },
  { title: 'Research & writing', detail: 'Research apps, references and workspaces', href: '/shop?category=Research%20%26%20writing' },
  { title: 'Digital products', detail: 'Ready-made apps, dashboards and software', href: '/shop?category=Digital%20development' },
];

export default function HomePage() {
  const [goal, setGoal] = useState('');

  return (
    <main className="home">
      <header className="nav">
        <Link className="brand" href="/" aria-label="Dia4AI home"><span className="mark">D</span><span><b>Dia4AI</b><small>Your AI. Your work. Your way.</small></span></Link>
        <nav aria-label="Main navigation">
          <Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link><Link href="/dia">Ask Dia</Link><Link href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><i /> ONE PLACE TO TURN NEEDS INTO RESULTS</div>
        <h1>What do you want<br /><em>to get done?</em></h1>
        <p className="intro">Start with a ready-made product or tell Dia what you want to achieve. See what is included, understand the cost, and agree on the plan before you pay. Purchased apps keep Dia beside you as the product assistant.</p>
        <div className="paths">
          <article className="path path-shop">
            <div className="path-top"><span className="path-icon">◇</span><span className="path-number">01 / READY-MADE</span></div>
            <h2>Explore Our Collection</h2>
            <p>Browse ready-to-use apps and digital products. Review genuine samples, included resources, limitations and price before ordering. Open the purchased app and ask Dia how to use it.</p>
            <Link className="action primary" href="/shop">Explore the collection <span>↗</span></Link>
          </article>
          <article className="path path-build">
            <div className="path-top"><span className="path-icon">✳</span><span className="path-number">02 / YOUR IDEA</span></div>
            <h2>Have an Idea? Build It.</h2>
            <p>Describe your goal. Dia can scope the application, resources and workflow, then plan development, testing and QA/QC against your requirements.</p>
            <Link className="action secondary" href="/build">Build a plan with Dia <span>↗</span></Link>
          </article>
        </div>
        <div className="hero-note"><span>✦</span> Clear scope. Transparent pricing. Your decision before payment.</div>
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

      <footer className="footer"><Link className="brand" href="/"><span className="mark">D</span><span><b>Dia4AI</b><small>One AI. Every Possibility.</small></span></Link><div><Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link><Link href="/support">Support</Link><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/legal#refund">Refunds</Link></div><small>Dia Pro: NPR 500 / 30 days. Product catalogue items are priced at USD $1–$2, with the NPR equivalent shown before purchase. Access and usage depend on currently released capabilities and fair-use limits.</small></footer>

      <style jsx>{`
:global(*){box-sizing:border-box}:global(body){margin:0;background:#f5f8ff;color:#102044;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.home{min-height:100vh;background:linear-gradient(180deg,#f8fbff 0%,#fff 48%,#f5f8ff 100%);color:#102044;overflow:hidden}a{color:inherit;text-decoration:none}
.nav{max-width:1220px;margin:auto;padding:16px 24px;min-height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #dfe7f5;gap:20px}.brand{display:flex;align-items:center;gap:11px}.brand>span:last-child{display:grid;gap:3px}.brand b{font-size:17px;color:#102044}.brand small{font-size:10px;color:#64728c}.mark{width:40px;height:40px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(135deg,#2056ff,#7b2cf5);color:#fff;font:800 25px Inter,sans-serif;box-shadow:0 8px 24px #2056ff30}.nav nav{display:flex;gap:25px;align-items:center;color:#4f5f7b;font-size:12px}.nav nav a:last-child{border:1px solid #d7e0f0;background:#fff;padding:10px 15px;border-radius:999px;color:#17305e}
.hero{max-width:1160px;margin:auto;padding:76px 26px 58px;text-align:center}.eyebrow{font-size:10px;font-weight:850;letter-spacing:2px;color:#51688e}.eyebrow i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#13d8ff;margin-right:9px;box-shadow:0 0 12px #13d8ff88}.hero h1{font:700 clamp(46px,7vw,78px)/.98 Inter,sans-serif;letter-spacing:-3px;margin:24px 0 18px;color:#102044}.hero h1 em,.section-head h2 em,.planner h2 em,.steps h2 em{background:linear-gradient(90deg,#2056ff,#7b2cf5,#13d8ff);-webkit-background-clip:text;background-clip:text;color:transparent;font-style:normal}.intro{max-width:700px;margin:0 auto;color:#61708b;font-size:15px;line-height:1.85}
.paths{display:grid;grid-template-columns:1fr 1fr;gap:16px;max-width:950px;margin:44px auto 0;text-align:left}.path{padding:28px;border:1px solid #dbe5f5;border-radius:20px;background:#fff;min-height:275px;display:flex;flex-direction:column;box-shadow:0 16px 45px #1f4b8d0d}.path-build{background:linear-gradient(145deg,#fff,#f7f5ff);border-color:#cfd8ff}.path-top{display:flex;align-items:center;justify-content:space-between}.path-icon{width:44px;height:44px;border-radius:14px;background:linear-gradient(135deg,#eaf2ff,#f0eaff);color:#2056ff;display:grid;place-items:center;font-size:24px}.path-number{font-size:9px;letter-spacing:1.5px;color:#71809a}.path h2{font:750 28px Inter,sans-serif;color:#142653;margin:25px 0 10px}.path p{color:#66748d;font-size:12px;line-height:1.8;margin:0 0 24px;max-width:410px}.action{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:13px 16px;border-radius:10px;font-size:12px;font-weight:800}.action span{font-size:17px}.primary{background:linear-gradient(90deg,#2056ff,#6f39f5);color:#fff;box-shadow:0 8px 24px #2056ff25}.secondary{border:1px solid #bfcaf0;color:#26417d;background:#f8f9ff}.hero-note{margin-top:24px;color:#71809a;font-size:11px}.hero-note span{color:#7b2cf5;margin-right:8px}
.collections{max-width:1160px;margin:auto;padding:58px 26px 82px;border-top:1px solid #e2e9f5}.section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:25px}.section-head h2,.planner h2,.steps h2{font:750 clamp(30px,4vw,45px)/1.08 Inter,sans-serif;letter-spacing:-1.5px;color:#142653;margin:13px 0 0}.section-head>a,.text-link{font-size:12px;color:#2056ff}.collection-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:11px}.collection{display:flex;align-items:center;gap:13px;padding:17px 14px;border:1px solid #dfe7f5;border-radius:13px;background:#fff}.collection>span{font-size:10px;color:#7b2cf5}.collection div{display:grid;gap:5px;min-width:0;flex:1}.collection b{font-size:12px;color:#19305f}.collection small{font-size:10px;color:#71809a;line-height:1.4}.collection i{font-style:normal;color:#2056ff}
.planner{max-width:1160px;margin:0 auto 80px;padding:42px 26px;border:1px solid #d9e3f2;border-radius:20px;background:linear-gradient(110deg,#f7faff,#fff);display:grid;grid-template-columns:1fr 1fr;gap:45px;align-items:center}.planner-copy>p{max-width:430px;color:#66748d;font-size:13px;line-height:1.8;margin:18px 0}.goal-box{padding:19px;border:1px solid #dce5f2;border-radius:15px;background:#fff;display:grid;gap:12px;box-shadow:0 12px 35px #244d890c}.goal-box label{font-size:12px;font-weight:800;color:#243b68}.goal-box textarea{resize:vertical;min-height:100px;padding:12px;border:1px solid #d9e2f0;border-radius:9px;background:#f9fbff;color:#102044;font:13px/1.7 inherit;outline:none}.goal-box textarea:focus{border-color:#2056ff}.goal-box button{border:0;border-radius:9px;background:linear-gradient(90deg,#2056ff,#7b2cf5);color:#fff;padding:13px;font-weight:800;font-size:12px;cursor:pointer}.goal-box button:disabled{opacity:.45;cursor:not-allowed}.goal-box small{font-size:10px;color:#7b879b}
.steps{max-width:1160px;margin:auto;padding:0 26px 80px}.steps h2{margin-bottom:28px}.step-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.step-grid article{padding:20px;border:1px solid #dfe7f5;border-radius:14px;background:#fff}.step-grid b{font-size:11px;color:#2056ff}.step-grid h3{font:750 18px Inter,sans-serif;color:#19305f;margin:17px 0 8px}.step-grid p{font-size:11px;line-height:1.7;color:#71809a;margin:0}
.footer{max-width:1160px;margin:auto;padding:25px 26px 35px;border-top:1px solid #dfe7f5;display:grid;grid-template-columns:1fr auto;gap:18px;align-items:center}.footer>div{display:flex;gap:19px;flex-wrap:wrap;color:#5f6d85;font-size:11px}.footer>small{grid-column:1/-1;color:#8590a4;font-size:10px}
@media(max-width:760px){.nav{padding:14px 18px}.nav nav{gap:13px;font-size:10px}.hero{padding:60px 18px 45px}.hero h1{letter-spacing:-2px}.paths{grid-template-columns:1fr;margin-top:34px}.path{min-height:245px;padding:22px}.collections{padding:45px 18px 60px}.collection-grid{grid-template-columns:1fr 1fr}.planner{margin:0 14px 60px;padding:24px 18px;grid-template-columns:1fr;gap:25px}.steps{padding:0 18px 60px}.step-grid{grid-template-columns:1fr}.footer{padding:24px 18px;grid-template-columns:1fr}.footer>small{grid-column:auto}}
@media(max-width:480px){.nav nav a:first-child{display:none}.collection-grid{grid-template-columns:1fr}.section-head{align-items:flex-start;flex-direction:column}.hero h1{font-size:49px}}
`}</style>
    </main>
  );
}
