'use client';

import Link from 'next/link';
import { useState } from 'react';

const fields = [
  { title: 'Engineering & construction', detail: 'BOQ, QA/QC, reports and project workflows', href: '/agents?category=engineering' },
  { title: 'Education & learning', detail: 'Study support, practice and learning resources', href: '/shop?category=Study%20%26%20learning' },
  { title: 'Business & operations', detail: 'Documents, planning and business workflows', href: '/agents?category=business' },
  { title: 'Research & writing', detail: 'Evidence review, reports and professional writing', href: '/agents?category=research' },
  { title: 'Software & digital products', detail: 'Coding support, websites and app ideas', href: '/agents?category=software' },
  { title: 'Design & marketing', detail: 'Creative concepts, content and campaigns', href: '/agents?category=design' },
];

export default function HomePage() {
  const [goal, setGoal] = useState('');

  return (
    <main className="home">
      <header className="nav">
        <Link className="brand" href="/" aria-label="Dia4AI home"><span className="mark">D</span><span><b>Dia4AI</b><small>One AI. Every Possibility.</small></span></Link>
        <nav aria-label="Main navigation">
          <Link href="/agents">AI Agents</Link><Link href="/shop">Collection</Link><Link href="/dia">Dia</Link><Link href="/login" className="sign-in">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><i /> ONE CONNECTED AI ECOSYSTEM</div>
        <h1>Bring your ideas.<br /><em>Make them possible.</em></h1>
        <p className="intro">Explore specialist AI agents, discover ready-made products and resources, or work with Dia — one integrated AI assistant connecting your ideas, tools and projects.</p>
        <div className="pillars">
          <article className="pillar">
            <div className="pillar-top"><span className="pillar-icon">✦</span><span className="pillar-number">01 / SPECIALIST CAPABILITIES</span></div>
            <h2>Explore Our AI Agents</h2>
            <p>Discover specialist capabilities across engineering, education, business, research, software and creative work. Check what is implemented, verified or planned.</p>
            <Link className="action primary" href="/agents">Explore AI agents <span>↗</span></Link>
          </article>
          <article className="pillar">
            <div className="pillar-top"><span className="pillar-icon">◇</span><span className="pillar-number">02 / READY-MADE SOLUTIONS</span></div>
            <h2>Explore Our Collection</h2>
            <p>Find products, apps, templates, books and resources that can help you start, improve or build an idea. Preview the real scope before making a decision.</p>
            <Link className="action secondary" href="/shop">Explore the collection <span>↗</span></Link>
          </article>
          <article className="pillar pillar-dia">
            <div className="pillar-top"><span className="pillar-icon">D</span><span className="pillar-number">03 / ONE INTEGRATED AI</span></div>
            <h2>One Integrated AI — Dia</h2>
            <p>One assistant connects agents, collection products, projects and workflows. Explain your goal and Dia helps find a solution or shape the work with you.</p>
            <div className="pillar-actions"><Link className="action primary" href="/dia">Talk to Dia <span>↗</span></Link><Link className="build-link" href="/build">Have an Idea? Build It. ↗</Link></div>
          </article>
        </div>
        <div className="hero-note"><span>✦</span> Clear scope. Transparent pricing. Your decision before payment.</div>
      </section>

      <section className="fields">
        <div className="section-head"><div><div className="eyebrow">ONE ECOSYSTEM, MANY FIELDS</div><h2>What kind of work<br /><em>are you planning?</em></h2></div><Link href="/agents">Explore capabilities ↗</Link></div>
        <div className="field-grid">
          {fields.map((item, index) => <Link href={item.href} className="field" key={item.title}><span>0{index + 1}</span><div><b>{item.title}</b><small>{item.detail}</small></div><i>↗</i></Link>)}
        </div>
      </section>

      <section className="planner">
        <div className="planner-copy"><div className="eyebrow">NOT SURE WHERE TO START?</div><h2>Tell Dia the outcome.<br /><em>Not the tool.</em></h2><p>Describe your goal in ordinary language. Dia can help identify relevant agents, collection products or a custom build plan. You can review the scope before deciding.</p><Link className="text-link" href="/dia">Open your integrated AI ↗</Link></div>
        <form className="goal-box" onSubmit={(event) => { event.preventDefault(); if (goal.trim()) window.location.href = '/build?goal=' + encodeURIComponent(goal.trim()); }}>
          <label htmlFor="goal">What would you like to accomplish?</label>
          <textarea id="goal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="For example: I want to build a civil QA/QC project workspace…" rows={4} maxLength={1200} />
          <button type="submit" disabled={!goal.trim()}>Build a plan with Dia <span>↗</span></button>
          <small>No payment is requested to describe your idea.</small>
        </form>
      </section>

      <section className="steps">
        <div className="eyebrow">FROM IDEA TO OUTCOME</div><h2>Explore it. Plan it. <em>Build it.</em></h2>
        <div className="step-grid">
          <article><b>01</b><h3>Find the right starting point</h3><p>Choose an agent, explore a ready-made collection item or tell Dia what you need.</p></article>
          <article><b>02</b><h3>Review the plan</h3><p>Understand scope, available capabilities, deliverables, samples, limitations and estimated cost.</p></article>
          <article><b>03</b><h3>Approve before action</h3><p>Proceed only after the final scope, price, timing and any external actions are clear.</p></article>
        </div>
      </section>

      <footer className="footer"><Link className="brand" href="/"><span className="mark">D</span><span><b>Dia4AI</b><small>Your AI. Your work. Your way.</small></span></Link><div><Link href="/agents">AI Agents</Link><Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link><Link href="/support">Support</Link><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link><Link href="/legal#refund">Refunds</Link></div><small>Founded by Siddhartha Yadav · Product access and availability are confirmed before checkout.</small></footer>

      <style jsx>{`
        :global(*){box-sizing:border-box}:global(body){margin:0;background:#f5f7fc;color:#14203b;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .home{min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#e7edff 0,transparent 46%),#f5f7fc;color:#14203b;overflow:hidden}a{color:inherit;text-decoration:none}
        .nav{max-width:1220px;margin:auto;padding:17px 28px;min-height:78px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e7f1;gap:20px}.brand{display:flex;align-items:center;gap:11px}.brand>span:last-child{display:grid;gap:3px}.brand b{font-size:16px}.brand small{font-size:10px;color:#73809a}.mark{width:40px;height:40px;display:grid;place-items:center;border-radius:13px;background:linear-gradient(145deg,#2056ff,#7b2cf5);color:#fff;font:700 24px Georgia,serif;box-shadow:0 8px 22px #2056ff30}.nav nav{display:flex;gap:26px;align-items:center;color:#52617e;font-size:12px}.nav nav .sign-in{border:1px solid #ccd6eb;padding:10px 16px;border-radius:999px;color:#17336e}
        .hero{max-width:1180px;margin:auto;padding:76px 28px 56px;text-align:center}.eyebrow{font-size:10px;font-weight:850;letter-spacing:2px;color:#536caa}.eyebrow i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2056ff;margin-right:9px;box-shadow:0 0 12px #2056ff55}.hero h1{font:400 clamp(45px,6vw,72px)/1.02 Georgia,serif;letter-spacing:-3px;margin:23px 0 17px}.hero h1 em,.section-head h2 em,.planner h2 em,.steps h2 em{color:#2056ff;font-style:normal}.intro{max-width:740px;margin:0 auto;color:#586783;font-size:14px;line-height:1.85}
        .pillars{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;max-width:1100px;margin:42px auto 0;text-align:left}.pillar{padding:24px;border:1px solid #dce4f2;border-radius:19px;background:#fff;min-height:280px;display:flex;flex-direction:column;box-shadow:0 12px 34px #14203b08}.pillar-dia{border-color:#aebfff;background:linear-gradient(155deg,#fff,#f0f3ff)}.pillar-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.pillar-icon{width:42px;height:42px;border-radius:13px;background:#edf2ff;color:#2056ff;display:grid;place-items:center;font-size:22px;font-weight:800}.pillar-dia .pillar-icon{background:linear-gradient(135deg,#2056ff,#7b2cf5);color:#fff}.pillar-number{font-size:8px;letter-spacing:1.2px;color:#8090ad}.pillar h2{font:400 25px Georgia,serif;margin:22px 0 10px;letter-spacing:-.4px}.pillar p{color:#64718a;font-size:11px;line-height:1.8;margin:0 0 20px}.action{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-radius:10px;font-size:11px;font-weight:800}.action span{font-size:16px}.primary{background:#2056ff;color:#fff}.secondary{background:#eef2ff;color:#1e49bc}.pillar-actions{display:grid;gap:9px;margin-top:auto}.pillar-actions .action{margin:0}.build-link{font-size:10px;font-weight:750;color:#5a48c8;padding:4px 2px}.hero-note{margin-top:23px;color:#687590;font-size:10px}.hero-note span{color:#7b2cf5;margin-right:8px}
        .fields{max-width:1180px;margin:auto;padding:50px 28px 72px;border-top:1px solid #e3e8f2}.section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:23px}.section-head h2,.planner h2,.steps h2{font:400 clamp(30px,4vw,42px)/1.1 Georgia,serif;letter-spacing:-1px;margin:12px 0 0}.section-head>a,.text-link{font-size:11px;color:#2856cb}.field-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.field{display:flex;align-items:center;gap:13px;padding:16px 15px;border:1px solid #e0e6f1;border-radius:12px;background:#fff}.field>span{font-size:10px;color:#8090ad}.field div{display:grid;gap:5px;min-width:0;flex:1}.field b{font-size:11px}.field small{font-size:9px;color:#71809a;line-height:1.5}.field i{font-style:normal;color:#2056ff}
        .planner{max-width:1124px;margin:0 auto 70px;padding:36px 30px;border:1px solid #dbe3f2;border-radius:19px;background:linear-gradient(110deg,#fff,#f0f3ff);display:grid;grid-template-columns:1fr 1fr;gap:42px;align-items:center}.planner-copy>p{max-width:440px;color:#64718a;font-size:12px;line-height:1.8;margin:16px 0}.goal-box{padding:18px;border:1px solid #dce4f2;border-radius:14px;background:#fff;display:grid;gap:11px;box-shadow:0 10px 25px #14203b08}.goal-box label{font-size:11px;font-weight:750;color:#24365c}.goal-box textarea{resize:vertical;min-height:96px;padding:12px;border:1px solid #dce4f2;border-radius:9px;background:#f9faff;color:#14203b;font:12px/1.7 inherit;outline:none}.goal-box textarea:focus{border-color:#6f91ff}.goal-box button{border:0;border-radius:9px;background:#2056ff;color:#fff;padding:12px;font-weight:800;font-size:11px;cursor:pointer}.goal-box button:disabled{opacity:.45;cursor:not-allowed}.goal-box small{font-size:9px;color:#7886a0}
        .steps{max-width:1180px;margin:auto;padding:0 28px 70px}.steps h2{margin-bottom:24px}.step-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.step-grid article{padding:19px;border:1px solid #e0e6f1;border-radius:13px;background:#fff}.step-grid b{font-size:10px;color:#2056ff}.step-grid h3{font:400 18px Georgia,serif;margin:14px 0 7px}.step-grid p{font-size:10px;line-height:1.7;color:#687590;margin:0}
        .footer{max-width:1180px;margin:auto;padding:23px 28px 32px;border-top:1px solid #e2e7f1;display:grid;grid-template-columns:1fr auto;gap:17px;align-items:center}.footer>div{display:flex;gap:17px;flex-wrap:wrap;color:#586783;font-size:10px}.footer>small{grid-column:1/-1;color:#8490a6;font-size:9px}
        @media(max-width:900px){.pillars{grid-template-columns:1fr;max-width:620px}.pillar{min-height:0}.field-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:700px){.nav{padding:13px 17px}.nav nav{gap:12px;font-size:10px}.nav nav a:first-child{display:none}.hero{padding:56px 17px 42px}.hero h1{letter-spacing:-2px}.fields{padding:40px 17px 55px}.field-grid{grid-template-columns:1fr}.planner{margin:0 12px 55px;padding:23px 17px;grid-template-columns:1fr;gap:23px}.steps{padding:0 17px 55px}.step-grid{grid-template-columns:1fr}.footer{padding:22px 17px;grid-template-columns:1fr}.footer>small{grid-column:auto}.section-head{align-items:flex-start;flex-direction:column}}
      `}</style>
    </main>
  );
}
