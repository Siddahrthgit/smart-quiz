'use client';

import { FormEvent, useState } from 'react';

type DiaSource = { title: string; url: string };
type Message = { role: 'dia' | 'you'; text: string; sources?: DiaSource[] };
const products = [
  { name: 'IIA AI Workspace', tag: 'AI assistant', description: 'Ask questions, work with documents, get explanations, and turn complex tasks into manageable steps.', href: 'https://iia.duckdns.org', action: 'Open IIA', icon: '✦' },
  { name: 'IIA Business', tag: 'For teams & companies', description: 'Practical AI implementation: workflow audits, review and rewrite, integration planning, and measurable business pilots.', href: 'https://iia.duckdns.org/business', action: 'Explore IIA Business', icon: '▦' },
  { name: 'IIA Learn Space', tag: 'Study & exam practice', description: 'Turn study PDFs into practice questions, take quizzes, review answers, and build stronger study habits.', href: 'https://iiagenerate.duckdns.org', action: 'Open IIA Learn Space', icon: '▤' },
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
        <nav aria-label="Main navigation"><a href="#products">Products</a><a href="/services">Services</a><a href="#pricing">Pricing</a><a href="#business">For Business</a><a href="#dia">Ask Dia</a><a className="portal-nav-cta" href="https://iia.duckdns.org">Open IIA <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> INTEGRATED INTELLIGENCE AGENT</div>
          <h1>A smarter way to<br /><span>work, learn, and grow.</span></h1>
          <p>Personalized dashboards, secure payments, guided workflows, and seamless access to your data in one intelligent platform.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="https://iia.duckdns.org">Get Started <span>↗</span></a><a className="portal-button portal-button-quiet" href="#features">Learn More <span>↓</span></a></div>
          <div className="portal-proof"><span>✦</span> Your workflow. Your progress. Your growth.</div>
        </div>
        <div className="portal-hero-visual" aria-label="AI workspace illustration">
          <div className="portal-glow" />
          <div className="portal-window"><div className="portal-window-top"><span/><span/><span/><b>IIA / workspace</b></div><div className="portal-window-body"><div className="portal-mini-mark">✦</div><div className="portal-window-label">YOUR AI WORKSPACE</div><div className="portal-window-title">What can we solve<br/>together today?</div><div className="portal-window-line long"/><div className="portal-window-line short"/><div className="portal-window-prompt"><span>Ask IIA anything...</span><b>↑</b></div></div></div>
          <div className="portal-float portal-float-top"><span>✦</span><div><b>Think clearly</b><small>Understand complex ideas</small></div></div>
          <div className="portal-float portal-float-bottom"><span>↗</span><div><b>Do meaningful work</b><small>Turn ideas into next steps</small></div></div>
        </div>
      </section>

      <section className="portal-value-strip"><div><b>Learn</b><span>Understand concepts and study smarter</span></div><div><b>Create</b><span>Work with ideas and documents</span></div><div><b>Implement</b><span>Make AI useful in your business</span></div></section>

      <section className="portal-products" id="products">
        <div className="portal-section-heading"><div className="portal-eyebrow">CHOOSE YOUR STARTING POINT</div><h2>What would you like <span>to get done?</span></h2><p>Choose a product based on your goal. Each card explains what it is for and takes you directly to that experience.</p></div>
        <div className="portal-product-grid">
          {products.map((product, index) => <article className={`portal-product-card ${index === 1 ? 'portal-product-featured' : ''}`} key={product.name}><div className="portal-card-top"><span className="portal-product-icon">{product.icon}</span><span className="portal-product-tag">{product.tag}</span></div><h3>{product.name}</h3><p>{product.description}</p><a href={product.href}>{product.action} <span>↗</span></a></article>)}
        </div>
      </section>

      <section className="portal-pricing" id="pricing"><div className="portal-section-heading"><div className="portal-eyebrow">IIA PRO</div><h2>More room to get things done.</h2><p>Understand the proposed IIA Pro plan before enquiring. These prices are indicative and are not active checkout offers.</p></div><div className="portal-pricing-card"><div className="portal-pricing-copy"><span className="portal-product-tag">PRO · PROPOSED PLAN</span><h3>IIA Pro</h3><p>For people who use IIA regularly for questions, planning, document assistance, and multitasking.</p><ul><li>Unlimited standard IIA chat, subject to fair use</li><li>Multitasking across supported workflows</li><li>Access to available standard IIA features</li><li>Explore the 1,000-entry service catalogue</li></ul><small>Fair-use policy applies. Advanced API calls, image/video generation, third-party provider charges, and specialist services may have separate limits or prices. Not available for purchase until checkout and plan enforcement are live.</small></div><div className="portal-pricing-amount"><div className="portal-price-option"><span>Monthly subscription · proposed</span><strong>NPR 1,000</strong><span>/ month</span></div><div className="portal-price-option portal-price-option-annual"><span>Annual subscription · proposed</span><strong>NPR 5,000</strong><span>/ year</span></div><a className="portal-button portal-button-primary" href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%27m%20interested%20in%20the%20proposed%20IIA%20Pro%20plans.%20Please%20confirm%20availability%20and%20fair-use%20terms." target="_blank" rel="noreferrer">Ask about Pro ↗</a></div></div></section>      <section className="portal-services-teaser" id="catalogue">
        <div className="portal-services-copy">
          <div className="portal-eyebrow">EXPLORE THE FULL CATALOGUE</div>
          <h2>One catalogue. <span>1,000 ways to get started.</span></h2>
          <p>Find a service by outcome: learning, documents, engineering, creative work, business workflows, or automation. Catalogue entries may describe planned services; availability is shown within each listing.</p>
          <div className="portal-services-actions">
            <a className="portal-button portal-button-primary" href="/services">Browse 1,000 AI services <span>↗</span></a>
            <a className="portal-button portal-button-quiet" href="#pricing">View proposed pricing <span>↓</span></a>
          </div>
        </div>
        <div className="portal-services-stats">
          <div><strong>1,000</strong><span>service listings</span></div>
          <div><strong>20</strong><span>focus categories</span></div>
          <div><strong>NPR 150</strong><span>proposed per task</span></div>
          <small>Prices and availability must be confirmed. Checkout and plan enforcement may not yet be active.</small>
        </div>
      </section>

      <section className="portal-business" id="business"><div className="portal-business-art"><div className="portal-business-ring"/><div className="portal-business-center">IIA<span>BUSINESS</span></div><div className="portal-business-node node-a">Workflow</div><div className="portal-business-node node-b">AI tools</div><div className="portal-business-node node-c">Outcomes</div></div><div className="portal-business-copy"><div className="portal-eyebrow">BUILT FOR REAL-WORLD RESULTS</div><h2>Your business doesn’t need more AI hype. <span>It needs useful outcomes.</span></h2><p>IIA Business helps teams identify repetitive work, review and improve business materials, plan integrations, and test practical AI solutions with clear success measures.</p><ul><li>Start with one real business problem</li><li>Plan around tools and data you already use</li><li>Keep people in control and measure results</li></ul><a className="portal-button portal-button-primary" href="https://iia.duckdns.org/business">Explore IIA Business <span>↗</span></a></div></section>

      <section className="portal-platform" id="features">
        <div className="portal-section-heading">
          <div className="portal-eyebrow">WHY CHOOSE IIA</div>
          <h2>A platform designed for <span>clarity, efficiency, and growth.</span></h2>
          <p>Our platform helps individuals and teams stay organized, focused, and productive. With personalized dashboards, users can manage their workflows, track progress, save important information, and access everything they need in one place. From task completion to document management, our system is built to simplify daily operations and improve performance.</p>
        </div>
        <div className="portal-platform-grid">
          <article><span>▦</span><h3>Personalized Workflow Dashboard</h3><h4>Your work, your progress, your way.</h4><p>Every user gets a dashboard tailored to their specific workflow. Clear instructions, saved data, and easy navigation make it simpler to stay on track and complete tasks with confidence. Whether you are managing work, learning, or handling daily responsibilities, everything is designed to support your progress.</p></article>
          <article><span>◇</span><h3>Secure Payments</h3><h4>Simple, secure, and reliable payments.</h4><p>Make transactions with confidence through Stripe-powered payment solutions. Secure checkout is available when the payment integration is configured and enabled for your account.</p></article>
          <article><span>✦</span><h3>Smart Assistance</h3><h4>Guidance that moves you forward.</h4><p>A personal assistant is built into the experience to help users understand next steps, stay informed, and navigate workflows with clarity. Dia helps reduce confusion and saves time across supported tasks.</p></article>
          <article><span>▤</span><h3>Learning Platform</h3><h4>Learn at your own pace.</h4><p>IIA Learn Space helps make education clear and organized. Users can work with study PDFs, practice questions, review answers, and track their learning progress.</p></article>
          <article><span>◉</span><h3>Built for Accessibility</h3><h4>Designed to be easy for everyone.</h4><p>We focus on creating a platform that is clear, accessible, and easy to understand, with intuitive design, simple navigation, and a responsive experience across devices.</p></article>
          <article><span>↓</span><h3>Download and Export</h3><h4>Everything ready when you need it.</h4><p>Users can save their work, download supported files, export available reports, and keep important documents accessible whenever needed. Available formats depend on each workflow.</p></article>
        </div>
        <div className="portal-key-features">
          <div><div className="portal-eyebrow">KEY FEATURES</div><h3>Everything you need <span>in one place.</span></h3></div>
          <ul><li>Personal dashboard for every workflow</li><li>Clear, step-by-step guidance</li><li>Secure online payments through Stripe when enabled</li><li>Data saving and progress tracking</li><li>Download and export supported files</li><li>Personal assistant support from Dia</li><li>Structured learning platform</li><li>Accessible and user-friendly experience</li></ul>
        </div>
      </section>
      <section className="portal-final-cta">
        <div className="portal-eyebrow">YOUR NEXT STEP STARTS HERE</div>
        <h2>Ready to transform the way you work?</h2>
        <p>Bring your workflows, learning, and AI assistance together with IIA.</p>
        <a className="portal-button portal-button-primary" href="https://iia.duckdns.org">Start today <span>↗</span></a>
      </section>\n\n      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure which product or service fits your task? Ask Dia to compare the options and guide you to the right starting point.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with IIA Learn Space?')}>What can IIA Learn Space do?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p>{message.sources && message.sources.length > 0 && <div className="portal-dia-sources"><b>Sources</b>{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div>}</div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about IIA..." aria-label="Ask Dia a question" maxLength={500}/><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia is powered by Gemini. Research answers may include web sources; verify important claims before acting.</div></div>
      </section>
      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a><p>Your workflow. Your progress. Your growth.</p><div><a href="https://iia.duckdns.org">IIA</a><a href="https://iia.duckdns.org/business">IIA Business</a><a href="https://iiagenerate.duckdns.org">IIA Learn Space</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>
    </main>
  );
}
