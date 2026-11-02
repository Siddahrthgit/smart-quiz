'use client';

import { FormEvent, useState } from 'react';

type DiaSource = { title: string; url: string };
type Message = { role: 'dia' | 'you'; text: string; sources?: DiaSource[] };
const products = [
  { name: 'IIA AI Workspace', tag: 'AI assistant', description: 'Ask questions, work with documents, get explanations, and turn complex tasks into manageable steps.', href: '/workspace', action: 'Open workspace', icon: '✦' },
  { name: 'IIA Business', tag: 'For teams & companies', description: 'Practical AI implementation: workflow audits, review and rewrite, integration planning, and measurable business pilots.', href: '/business', action: 'Explore IIA Business', icon: '▦' },
  { name: 'IIA Learn Space', tag: 'Study & exam practice', description: 'Turn study PDFs into practice questions, take quizzes, review answers, and build stronger study habits.', href: '/dashboard', action: 'Open learn space', icon: '▤' },
];


export default function HomePage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'dia', text: 'Hi, I’m Dia, your guide to Integrated Intelligence Agent. I can explain what each product does and help you choose the right place to start. What would you like to know?' },
  ]);
  const [busy, setBusy] = useState(false);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setMessages((items) => [...items, { role: 'you', text }]);
    setQuestion('');
    setBusy(true);
    try {
      const response = await fetch('/api/dia', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.message === 'string' ? data.message : 'Dia could not complete the request.');
      setMessages((items) => [...items, {
        role: 'dia',
        text: typeof data.reply === 'string' ? data.reply : 'Dia returned an empty answer.',
        sources: Array.isArray(data.sources) ? data.sources.filter((source: unknown): source is DiaSource =>
          typeof source === 'object' && source !== null &&
          typeof (source as DiaSource).title === 'string' &&
          typeof (source as DiaSource).url === 'string' &&
          /^https?:\/\//i.test((source as DiaSource).url)
        ) : [],
      }]);
    } catch (error) {
      setMessages((items) => [...items, {
        role: 'dia',
        text: error instanceof Error ? error.message : 'Dia could not connect. Please try again.',
      }]);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="portal-page">
      <header className="portal-nav">
        <a className="portal-brand" href="/" aria-label="Integrated Intelligence Agent home"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a>
        <nav aria-label="Main navigation"><a href="#products">Products</a><a href="/services">Services</a><a href="#pricing">Pricing</a><a href="#business">For Business</a><a href="#dia">Ask Dia</a><a className="portal-nav-cta" href="/login">Open IIA <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> INTEGRATED INTELLIGENCE AGENT</div>
          <h1>A smarter way to<br /><span>work, learn, and grow.</span></h1>
          <p>Personalized dashboards, secure payments, guided workflows, and seamless access to your data in one intelligent platform.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="/login">Get Started <span>↗</span></a><a className="portal-button portal-button-quiet" href="#features">Learn More <span>↓</span></a></div>
          <div className="portal-proof"><span>✦</span> Your workflow. Your progress. Your growth.</div>
        </div>
        <div className="portal-hero-visual" aria-label="AI workspace illustration">
          <div className="portal-glow" />
          <div className="portal-window"><div className="portal-window-top"><span/><span/><span/><b>IIA / workspace</b></div><div className="portal-window-body"><div className="portal-mini-mark">✦</div><div className="portal-window-stack"><div /><div /><div /></div><div className="portal-window-copy"><b>Smart workflow</b><small>Structured, clear, and guided</small></div></div></div>
          <div className="portal-float portal-float-top"><span>✦</span><div><b>Think clearly</b><small>Understand complex ideas</small></div></div>
          <div className="portal-float portal-float-bottom"><span>↗</span><div><b>Do meaningful work</b><small>Turn ideas into next steps</small></div></div>
        </div>
      </section>

      <section className="portal-value-strip"><div><b>Learn</b><span>Understand concepts and study smarter</span></div><div><b>Create</b><span>Work with ideas and documents</span></div><div><b>Implement</b><span>Make AI useful in your business</span></div></section>

      <section className="portal-products" id="products">
        <div className="portal-section-heading"><div className="portal-eyebrow">CHOOSE YOUR STARTING POINT</div><h2>What would you like <span>to get done?</span></h2><p>Choose a product based on your goal and start from the place that makes the most sense for your workflow.</p></div>
        <div className="portal-product-grid">
          {products.map((product, index) => <article className={`portal-product-card ${index === 1 ? 'portal-product-featured' : ''}`} key={product.name}><div className="portal-card-top"><span className="portal-card-icon">{product.icon}</span><span className="portal-card-tag">{product.tag}</span></div><h3>{product.name}</h3><p>{product.description}</p><a href={product.href}>{product.action} <span>↗</span></a></article>)}
        </div>
      </section>

      <section className="portal-pricing" id="pricing"><div className="portal-section-heading"><div className="portal-eyebrow">IIA PRO</div><h2>More room to get things done.</h2><p>Understand the value, compare the options, and choose the right way to move forward with your workflow.</p></div>
        <div className="portal-pricing-grid">
          <article className="portal-pricing-card">
            <span>Starter</span>
            <strong>Free</strong>
            <p>Explore the core experience and begin to understand the platform.</p>
            <a href="/login">Start free</a>
          </article>
          <article className="portal-pricing-card portal-pricing-featured">
            <span>Pro</span>
            <strong>Custom</strong>
            <p>Unlock more personalized workflows, business support, and guided product paths.</p>
            <a href="/business">Talk to IIA</a>
          </article>
        </div>
        <div className="portal-services-copy">
          <div className="portal-eyebrow">EXPLORE THE FULL CATALOGUE</div>
          <h2>One catalogue. <span>1,000 ways to get started.</span></h2>
          <p>Find a service by outcome: learning, documents, engineering, creative work, business workflows, or automation.</p>
          <div className="portal-services-actions">
            <a className="portal-button portal-button-primary" href="/services">Browse 1,000 AI services <span>↗</span></a>
            <a className="portal-button portal-button-quiet" href="#pricing">View proposed pricing <span>↓</span></a>
          </div>
        </div>
        <div className="portal-services-stats">
          <div><strong>1,000</strong><span>service listings</span></div>
          <div><strong>20</strong><span>focus categories</span></div>
          <div><strong>Custom</strong><span>proposed for your workflow</span></div>
          <small>Prices and availability must be confirmed. Checkout and plan enforcement may not yet be active.</small>
        </div>
      </section>

      <section className="portal-business" id="business"><div className="portal-business-art"><div className="portal-business-ring"/><div className="portal-business-center">IIA<span>BUSINESS</span></div></div><div className="portal-business-copy"><div className="portal-eyebrow">FOR BUSINESS</div><h2>AI that helps real teams move faster.</h2><p>Map your workflows, reduce friction, and start with the right business use case with practical guidance and clear next steps.</p><a className="portal-button portal-button-primary" href="/business">Explore business tools <span>↗</span></a></div></section>

      <section className="portal-platform" id="features">
        <div className="portal-section-heading">
          <div className="portal-eyebrow">WHY CHOOSE IIA</div>
          <h2>A platform designed for <span>clarity, efficiency, and growth.</span></h2>
          <p>Our platform helps individuals and teams stay organized, focused, and productive. With personalized dashboards, users can manage their workflows, track progress, save important information, and keep momentum without friction.</p>
        </div>
        <div className="portal-platform-grid">
          <article><span>▦</span><h3>Personalized Workflow Dashboard</h3><h4>Your work, your progress, your way.</h4><p>Every user gets a dashboard tailored to their specific workflow. Clear information, useful structure, and more room to move forward.</p></article>
          <article><span>◇</span><h3>Secure Payments</h3><h4>Simple, secure, and reliable payments.</h4><p>Make transactions with confidence through Stripe-powered payment solutions when the integration is enabled and configured.</p></article>
          <article><span>✦</span><h3>Smart Assistance</h3><h4>Guidance that moves you forward.</h4><p>A personal assistant is built into the experience to help users understand next steps, stay focused, and make better decisions.</p></article>
          <article><span>▤</span><h3>Learning Platform</h3><h4>Learn at your own pace.</h4><p>IIA Learn Space helps make education clear and organized. Users can work with study PDFs, practice quizzes, and improve comprehension over time.</p></article>
          <article><span>◉</span><h3>Built for Accessibility</h3><h4>Designed to be easy for everyone.</h4><p>We focus on clear structure, readable interactions, and layouts that are easier to use across devices and environments.</p></article>
          <article><span>↓</span><h3>Download and Export</h3><h4>Everything ready when you need it.</h4><p>Users can save their work, download supported files, export available reports, and keep important outputs in a usable format.</p></article>
        </div>
        <div className="portal-key-features">
          <div><div className="portal-eyebrow">KEY FEATURES</div><h3>Everything you need <span>in one place.</span></h3></div>
          <ul><li>Personal dashboard for every workflow</li><li>Clear, step-by-step guidance</li><li>Secure online payments through Stripe when enabled</li><li>Data saving and progress tracking</li><li>Accessible layouts and clear interactions</li></ul>
        </div>
      </section>
      <section className="portal-final-cta">
        <div className="portal-eyebrow">YOUR NEXT STEP STARTS HERE</div>
        <h2>Ready to transform the way you work?</h2>
        <p>Bring your workflows, learning, and AI assistance together with IIA.</p>
        <a className="portal-button portal-button-primary" href="/login">Start today <span>↗</span></a>
      </section>

      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure where to start? Ask Dia to explain the IIA products, compare use cases, and point you to the right tool.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with IIA Learn Space?')}>What is StudyPDF?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p>{message.sources && message.sources.length > 0 && <div className="portal-dia-sources"><b>Sources</b>{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div>}</div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about IIA..." aria-label="Ask Dia a question" maxLength={500} /><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia is powered by Gemini. Research answers may include web sources; verify important claims before acting.</div></div>
      </section>
      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a><p>Your workflow. Your progress. Your growth.</p><div><a href="/services">IIA</a><a href="/business">IIA Business</a><a href="/dashboard">IIA Learn Space</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>
    </main>
  );
}
