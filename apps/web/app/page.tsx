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
        <nav><a href="#why">Why IIA</a><a href="#workflow">Dashboard</a><a href="#products">Products</a><a href="#payments">Payments</a><a href="#dia">Ask Dia</a><a className="portal-nav-cta" href="/login">Get Started <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> INTEGRATED INTELLIGENCE AGENT</div>
          <h1>A smarter way to<br /><span>work, learn, and grow.</span></h1>
          <p>Personalized dashboards, secure payments, guided workflows, and seamless access to your data in one intelligent platform.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="/login">Get Started <span>↗</span></a><a className="portal-button portal-button-quiet" href="#why">Learn More <span>↓</span></a></div>
          <div className="portal-proof"><span>✦</span> One place to understand your AI tools</div>
        </div>
        <div className="portal-hero-visual" aria-label="AI workspace illustration">
          <div className="portal-glow" />
          <div className="portal-window"><div className="portal-window-top"><span/><span/><span/><b>IIA / workspace</b></div><div className="portal-window-body"><div className="portal-mini-mark">✦</div><div className="portal-window-label">YOUR AI WORKSPACE</div><div className="portal-window-title">What can we solve<br/>together today?</div><div className="portal-window-line long"/><div className="portal-window-line short"/><div className="portal-window-prompt"><span>Ask IIA anything...</span><b>↑</b></div></div></div>
          <div className="portal-float portal-float-top"><span>✦</span><div><b>Think clearly</b><small>Understand complex ideas</small></div></div>
          <div className="portal-float portal-float-bottom"><span>↗</span><div><b>Do meaningful work</b><small>Turn ideas into next steps</small></div></div>
        </div>
      </section>

      <section className="portal-value-strip" id="why"><div><b>Learn</b><span>Understand concepts and study smarter</span></div><div><b>Create</b><span>Work with ideas and documents</span></div><div><b>Implement</b><span>Make AI useful in your business</span></div></section>

      <section className="premium-section premium-why"><div className="premium-heading"><span>WHY CHOOSE IIA</span><h2>One intelligent platform.<br/><em>More room to move forward.</em></h2><p>Our platform helps individuals and teams stay organized, focused, and productive.</p></div><div className="premium-why-grid"><article><b>01 / Organize</b><h3>Your work, in context</h3><p>With personalized dashboards, users can manage their workflows, track progress, save important information, and access everything they need in one place.</p></article><article><b>02 / Get guidance</b><h3>Support at every step</h3><p>A personal assistant helps support users through each workflow, while dedicated products keep learning and business tasks focused.</p></article><article><b>03 / Keep growing</b><h3>Progress you can follow</h3><p>Our learning platform provides clear guidance and progress tracking, helping users turn information into practical next steps.</p></article></div></section>

      <section className="premium-section premium-workflow" id="workflow"><div className="premium-workflow-copy"><span>PERSONALIZED WORKFLOW DASHBOARD</span><h2>See what matters.<br/><em>Move with clarity.</em></h2><p>Bring your workflows, saved information, and progress into a focused workspace. Sign in to access the dashboard and the tools available to your account.</p><a className="portal-button portal-button-primary" href="/dashboard">Open Dashboard <span>↗</span></a></div><div className="premium-dashboard-preview" aria-label="Illustrative dashboard layout"><div className="premium-dash-top"><span>IIA / YOUR WORKSPACE</span><i>● ● ●</i></div><div className="premium-dash-body"><aside><b>IIA</b><span>Overview</span><span>Workflows</span><span>Saved items</span><span>Progress</span></aside><div className="premium-dash-main"><small>YOUR OVERVIEW</small><h3>Welcome back</h3><div className="premium-dash-cards"><div><small>WORKSPACE</small><b>Stay organized</b></div><div><small>PROGRESS</small><b>Keep moving</b></div></div><div className="premium-dash-line"></div><div className="premium-dash-line short"></div><p>Illustrative interface preview · sign in to view your account</p></div></div></div></section>

      <section className="premium-section premium-payments" id="payments"><div><span>SECURE PAYMENTS</span><h2>Simple, secure<br/><em>transactions.</em></h2><p>Payment experiences should be clear and reliable across mobile and desktop. Stripe checkout can be connected when the production payment integration and required configuration are available.</p><small>Payment availability is determined by the live checkout configuration. This page does not simulate successful payments.</small></div><div className="premium-payment-card"><div className="premium-payment-icon">↗</div><b>Secure checkout</b><p>Protected payment flow</p><div className="premium-payment-rule"></div><span>Payment status</span><strong>Only shown after a verified transaction</strong></div></section>

      <section className="premium-section premium-access"><div><span>BUILT FOR ACCESSIBILITY</span><h2>Designed to feel<br/><em>clear and natural.</em></h2><p>The experience is designed to be simple, accessible, and easy to use for everyone.</p></div><div className="premium-access-list"><p>Readable typography and clear contrast</p><p>Responsive layouts for mobile, tablet, and desktop</p><p>Keyboard-friendly navigation and controls</p><p>Clear loading, empty, and error states</p></div></section>

      <section className="premium-section premium-export"><div><span>DOWNLOAD AND EXPORT</span><h2>Your information<br/><em>stays useful.</em></h2><p>Save and export information through the download options supported by each IIA product. Available formats and permissions depend on the tool and your account.</p><a className="portal-button portal-button-quiet" href="https://iia.duckdns.org">Explore available tools <span>↗</span></a></div><div className="premium-export-art"><div>FILE / EXPORT</div><strong>DATA</strong><span>Save · Organize · Reuse</span></div></section>

      <section className="portal-products" id="products">
        <div className="portal-section-heading"><div className="portal-eyebrow">THE IIA ECOSYSTEM</div><h2>One mission. <span>Purpose-built tools.</span></h2><p>Explore every project, compare the proposed pricing, and open the product or service that fits your goal.</p></div>
        <div className="portal-product-grid">
          {products.map((product, index) => <article className={`portal-product-card ${index === 1 ? 'portal-product-featured' : ''}`} key={product.name}><div className="portal-card-top"><span className="portal-product-icon">{product.icon}</span><span className="portal-product-tag">{product.tag}</span></div><h3>{product.name}</h3><p>{product.description}</p><a href={product.href}>{product.action} <span>↗</span></a></article>)}
        </div>
      </section>

      <section className="portal-pricing" id="pricing"><div className="portal-section-heading"><div className="portal-eyebrow">IIA PRO</div><h2>More room to get things done.</h2><p>Simple proposed pricing for regular IIA use. Subscription billing and entitlements must be activated before this offer can be purchased.</p></div><div className="portal-pricing-card"><div className="portal-pricing-copy"><span className="portal-product-tag">PRO · PROPOSED PLAN</span><h3>IIA Pro</h3><p>For people who use IIA regularly for questions, planning, document assistance, and multitasking.</p><ul><li>Unlimited standard IIA chat, subject to fair use</li><li>Multitasking across supported workflows</li><li>Access to available standard IIA features</li><li>Explore the 1,000-entry service catalogue</li></ul><small>Fair-use policy applies. Advanced API calls, image/video generation, third-party provider charges, and specialist services may have separate limits or prices. Not available for purchase until checkout and plan enforcement are live.</small></div><div className="portal-pricing-amount"><div className="portal-price-option"><span>Monthly subscription · proposed</span><strong>NPR 1,000</strong><span>/ month</span></div><div className="portal-price-option portal-price-option-annual"><span>Annual subscription · proposed</span><strong>NPR 5,000</strong><span>/ year</span></div><a className="portal-button portal-button-primary" href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%27m%20interested%20in%20the%20proposed%20IIA%20Pro%20plans.%20Please%20confirm%20availability%20and%20fair-use%20terms." target="_blank" rel="noreferrer">Ask about Pro ↗</a></div></div></section>      <section className="portal-services-teaser" id="catalogue">
        <div className="portal-services-copy">
          <div className="portal-eyebrow">EXPLORE THE FULL CATALOGUE</div>
          <h2>One catalogue. <span>1,000 ways to get started.</span></h2>
          <p>Explore AI service listings for learning, documents, engineering, creative work, business workflows, and automation. Listings describe planned or supported use cases; not every service is a live, standalone tool.</p>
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

      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure where to start? Ask Dia to explain the IIA products, compare use cases, and point you to the right tool.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with IIA Learn Space?')}>What is StudyPDF?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p>{message.sources && message.sources.length > 0 && <div className="portal-dia-sources"><b>Sources</b>{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div>}</div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about IIA..." aria-label="Ask Dia a question" maxLength={500}/><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia is powered by Gemini. Research answers may include web sources; verify important claims before acting.</div></div>
      </section>
      <section className="premium-section premium-features"><div className="premium-heading"><span>KEY FEATURES</span><h2>Everything connected<br/><em>to your next step.</em></h2></div><div className="premium-feature-grid">{[["⌘","Personalized dashboards","A focused view of your available workspace."],["↗","Workflow management","Organize supported tasks and activities."],["◷","Progress tracking","Follow activity and learning progress where available."],["✦","Intelligent assistance","Get help from the Gemini-powered Dia assistant."],["▤","Learning and development","Explore IIA Learn Space for study workflows."],["◇","Secure payments","Use checkout only where a verified payment integration is enabled."],["▣","Data storage","Access saved information within supported account features."],["⇩","Download and export","Use the export options provided by each product."],["▱","Mobile-friendly access","Work across supported screen sizes."],["▦","Business productivity","Explore practical AI support for business workflows."]].map(([icon,title,description])=><article key={title}><b>{icon}</b><h3>{title}</h3><p>{description}</p></article>)}</div></section>

      <section className="premium-final-cta"><span>YOUR NEXT STEP STARTS HERE</span><h2>Everything you need<br/><em>to move forward.</em></h2><p>Bring your workflows, learning, and productivity together with IIA.</p><a className="portal-button portal-button-primary" href="/login">Get Started <span>↗</span></a></section>

      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a><p>Your workflow. Your progress. Your growth.</p><div><a href="https://iia.duckdns.org">IIA</a><a href="https://iia.duckdns.org/business">IIA Business</a><a href="https://iiagenerate.duckdns.org">IIA Learn Space</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>
    </main>
  );
}
