'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';

const areas = [
  { number: '01', title: 'Learn', description: 'Understand difficult topics, practise skills and build confidence.', href: '/learn', tag: 'EDUCATION' },
  { number: '02', title: 'Research', description: 'Explore questions, organise sources and turn information into insight.', href: '/tools', tag: 'KNOWLEDGE' },
  { number: '03', title: 'Build', description: 'Shape an idea into a clear project, scope and practical next steps.', href: '/build', tag: 'PROJECTS' },
  { number: '04', title: 'Create', description: 'Make useful documents, plans and digital work with Dia.', href: '/app', tag: 'CREATION' },
  { number: '05', title: 'Business', description: 'Find practical resources and move business work forward.', href: '/business', tag: 'WORK' },
  { number: '06', title: 'Discover', description: 'Explore ready-made products, templates and useful resources.', href: '/shop', tag: 'COLLECTION' },
];

const steps = [
  { number: '01', title: 'Bring the problem', text: 'Explain what you are trying to do in your own words.' },
  { number: '02', title: 'Get a clear path', text: 'Dia helps you understand the options and the next useful step.' },
  { number: '03', title: 'Make progress', text: 'Work through the task, keep your output and continue when ready.' },
];

export default function HomePage() {
  const [goal, setGoal] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = goal.trim();
    if (value) window.location.href = '/build?goal=' + encodeURIComponent(value);
  }

  return (
    <main className="dia-home">
      <header className="dia-nav">
        <Link className="dia-brand" href="/" aria-label="Dia4AI home">
          <span className="dia-brand-mark">d</span>
          <span className="dia-brand-copy"><strong>dia4ai</strong><small>LEARN · CREATE · GROW</small></span>
        </Link>
        <nav className="dia-nav-links" aria-label="Main navigation">
          <Link href="#ecosystem">Explore</Link>
          <Link href="/shop">Products</Link>
          <Link href="/support">Support</Link>
        </nav>
        <div className="dia-nav-actions">
          <Link className="dia-signin" href="/login">Sign in</Link>
          <Link className="dia-nav-cta" href="/app">Open Dia <span>↗</span></Link>
        </div>
      </header>

      <section className="dia-hero">
        <div className="dia-hero-orbit dia-orbit-one" aria-hidden="true" />
        <div className="dia-hero-orbit dia-orbit-two" aria-hidden="true" />
        <div className="dia-hero-content">
          <div className="dia-kicker"><span /> A BETTER WAY TO MOVE FORWARD</div>
          <h1>Bring the problem.<br /><em>Leave with progress.</em></h1>
          <p className="dia-hero-lead">A connected learning platform with an AI study assistant for PDF learning and quiz practice, plus research, project planning and tools to help you grow.</p>
          <div className="dia-hero-actions">
            <Link className="dia-button dia-button-primary" href="/build">Start with Dia <span>↗</span></Link>
            <Link className="dia-button dia-button-quiet" href="#ecosystem">Explore the platform <span>↓</span></Link>
          </div>
          <div className="dia-trust-line"><span className="dia-trust-dot" /> One connected experience <i /> Tools with a clear purpose <i /> Progress you can keep</div>
        </div>
        <div className="dia-hero-art" aria-label="Abstract green illustration representing connected ideas">
          <div className="dia-art-ring ring-outer" />
          <div className="dia-art-ring ring-middle" />
          <div className="dia-art-core"><span>d</span><small>DIA INTELLIGENCE</small></div>
          <div className="dia-art-node node-top">LEARN</div>
          <div className="dia-art-node node-right">CREATE</div>
          <div className="dia-art-node node-bottom">GROW</div>
          <div className="dia-art-node node-left">DISCOVER</div>
        </div>
        <div className="dia-hero-bottom"><span>01 — A PLACE TO BEGIN</span><span>DESIGNED AROUND YOUR PROGRESS</span></div>
      </section>

      <section className="dia-intro-band">
        <div><span className="dia-section-label">NOT ANOTHER TOOL COLLECTION</span><h2>One place. Many ways<br /><em>to make progress.</em></h2></div>
        <p>Different goals need different tools. Dia brings them into one coherent experience, so you can focus on what you want to achieve instead of figuring out where to go next.</p>
      </section>

      <section className="dia-ecosystem" id="ecosystem">
        <div className="dia-section-heading">
          <div><span className="dia-section-label">THE DIA ECOSYSTEM</span><h2>Choose where<br /><em>you want to grow.</em></h2></div>
          <p>Start with the area that matches your goal. Move between them without losing the bigger picture.</p>
        </div>
        <div className="dia-area-grid">
          {areas.map((area) => (
            <Link className="dia-area-card" href={area.href} key={area.number}>
              <div className="dia-area-top"><span>{area.number}</span><span className="dia-area-arrow">↗</span></div>
              <div className="dia-area-body"><span className="dia-area-tag">{area.tag}</span><h3>{area.title}</h3><p>{area.description}</p></div>
              <div className="dia-area-link">Explore area <span>→</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="dia-prompt-section">
        <div className="dia-prompt-copy">
          <span className="dia-section-label">START WITH WHAT'S ON YOUR MIND</span>
          <h2>You don't need to<br />know the right tool.<br /><em>Just the goal.</em></h2>
          <p>Tell Dia what is getting in your way. Start with a question, a challenge or an idea you want to develop.</p>
          <div className="dia-prompt-note"><span>✳</span> Your next step starts with a clear conversation.</div>
        </div>
        <form className="dia-prompt-card" onSubmit={handleSubmit}>
          <div className="dia-prompt-card-head"><span className="dia-live-indicator" /> DIA IS READY</div>
          <label htmlFor="dia-goal">What would you like to make progress on?</label>
          <textarea id="dia-goal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="I want to learn, solve, plan or create…" rows={5} maxLength={1200} />
          <div className="dia-prompt-card-foot"><small>No need to choose a tool first.</small><button type="submit" disabled={!goal.trim()}>Continue with Dia <span>↗</span></button></div>
        </form>
      </section>

      <section className="dia-how">
        <div className="dia-section-heading"><div><span className="dia-section-label">A SIMPLE WAY FORWARD</span><h2>From uncertainty<br /><em>to action.</em></h2></div><p>Dia is designed to help you move through the work, not leave you with another list of things to figure out.</p></div>
        <div className="dia-steps">
          {steps.map((step) => <article className="dia-step" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.text}</p></div></article>)}
        </div>
      </section>

      <section className="dia-final-cta"><div><span className="dia-section-label">YOUR NEXT STEP STARTS HERE</span><h2>Make room for<br /><em>what's possible.</em></h2></div><Link className="dia-button dia-button-primary" href="/build">Start with Dia <span>↗</span></Link></section>

      <footer className="dia-footer">
        <Link className="dia-brand" href="/"><span className="dia-brand-mark">d</span><span className="dia-brand-copy"><strong>dia4ai</strong><small>LEARN · CREATE · GROW</small></span></Link>
        <div className="dia-footer-links"><Link href="/shop">Products</Link><Link href="/build">Build</Link><Link href="/support">Support</Link><Link href="/legal#privacy">Privacy</Link><Link href="/legal#terms">Terms</Link></div>
        <small>© {new Date().getFullYear()} Dia4AI. Built to help people move forward.</small>
      </footer>
    </main>
  );
}
