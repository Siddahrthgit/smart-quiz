'use client';

import Link from 'next/link';
import { useState } from 'react';

const examples = [
  { title: 'Research a topic', detail: 'Organize evidence into a clear, sourced outline', prompt: 'Research this topic, organize the evidence, and prepare a clear outline with sources: ' },
  { title: 'Prepare a report', detail: 'Structure a professional report from your brief', prompt: 'Help me prepare a professional report about: ' },
  { title: 'Plan a business project', detail: 'Turn an idea into a practical project plan', prompt: 'Help me plan this business project, including scope and practical next steps: ' },
  { title: 'Create a website', detail: 'Describe the website you want to build', prompt: 'Help me plan and create a website for: ' },
];

export default function HomePage() {
  const [goal, setGoal] = useState('');

  return (
    <main className="home">
      <header className="nav">
        <Link className="brand" href="/" aria-label="Dia4AI home"><span className="mark">d</span><span><b>Dia4AI</b><small>Your AI. Your work. Your way.</small></span></Link>
        <nav aria-label="Main navigation">
          <Link href="#examples">Examples</Link><Link href="#how-it-works">How it works</Link><Link href="/dia">Open Dia</Link><Link href="/login">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="eyebrow"><i /> ONE COMMAND. A PLACE TO GET WORK DONE.</div>
        <h1>Give Dia a command.<br /><em>Get work moving.</em></h1>
        <p className="intro">Describe what you need in your own words. Dia helps understand the task, work with available capabilities, and return a useful result while making limitations clear.</p>
        <div className="hero-note"><span>✦</span> No special format. Start with one clear command.</div>
      </section>

      <section className="collections" id="examples">
        <div className="section-head"><div><div className="eyebrow">START WITH AN EXAMPLE</div><h2>Type what you need.<br /><em>Dia takes it from there.</em></h2></div><Link href="/dia">Open Dia ↗</Link></div>
        <div className="collection-grid">
          {examples.map((item, index) => <Link href={`/dia?prompt=${encodeURIComponent(item.prompt)}`} className="collection" key={item.title}><span>0{index + 1}</span><div><b>{item.title}</b><small>{item.detail}</small></div><i>↗</i></Link>)}
        </div>
      </section>

      <section className="planner">
        <div className="planner-copy"><div className="eyebrow">YOUR COMMAND STARTS HERE</div><h2>One message.<br /><em>Your intended result.</em></h2><p>Write naturally. Include the outcome you want and any important context. Dia will tell you what it can do and what may need your input.</p><Link className="text-link" href="/dia">Open the Dia workspace ↗</Link></div>
        <form className="goal-box" onSubmit={(event) => { event.preventDefault(); if (goal.trim()) window.location.href = '/dia?prompt=' + encodeURIComponent(goal.trim()); }}>
          <label htmlFor="goal">What do you need Dia to do?</label>
          <textarea id="goal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="Example: Review this project brief and prepare a practical action plan…" rows={4} maxLength={4000} />
          <button type="submit" disabled={!goal.trim()}>Send command to Dia <span>↗</span></button>
          <small>Start with a command. No payment is requested to describe your task.</small>
        </form>
      </section>

      <section className="steps" id="how-it-works">
        <div className="eyebrow">HOW DIA WORKS</div><h2>From your command<br /><em>to useful work.</em></h2>
        <div className="step-grid">
          <article><b>01</b><h3>Understand</h3><p>Dia interprets your request and identifies the outcome you are asking for.</p></article>
          <article><b>02</b><h3>Work</h3><p>Dia uses the relevant available capabilities and explains when something is unsupported or needs more input.</p></article>
          <article><b>03</b><h3>Return the result</h3><p>You receive the work, sources or next steps that the task supports. Review important details before relying on them.</p></article>
        </div>
      </section>

      <footer className="footer"><Link className="brand" href="/"><span className="mark">d</span><span><b>Dia4AI</b><small>One AI. Every Possibility.</small></span></Link><div><Link href="/dia">Open Dia</Link><Link href="/shop">Explore resources and services</Link><Link href="#examples">Examples</Link><Link href="/support">Customer support</Link><Link href="/legal#privacy">Privacy policy</Link><Link href="/legal#terms">Terms of use</Link><Link href="/legal#refund">Refund policy</Link></div><small>Product access, pricing and availability are confirmed for each released app before checkout.</small></footer>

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
