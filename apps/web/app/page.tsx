'use client';

import { FormEvent, useState } from 'react';

type Message = { role: 'dia' | 'you'; text: string };
const products = [
  { name: 'IIA AI Workspace', tag: 'AI assistant', description: 'Ask questions, work with documents, get explanations, and turn complex tasks into manageable steps.', href: 'https://iia.duckdns.org', action: 'Open IIA', icon: '✦' },
  { name: 'IIA Business', tag: 'For teams & companies', description: 'Practical AI implementation: workflow audits, review and rewrite, integration planning, and measurable business pilots.', href: 'https://iia.duckdns.org/business', action: 'Explore IIA Business', icon: '▦' },
  { name: 'StudyPDF', tag: 'Study & exam practice', description: 'Use your own study material to create practice questions, take quizzes, and review your results.', href: 'https://studypdf.duckdns.org', action: 'Open StudyPDF', icon: '▤' },
];
const answer = (raw: string) => {
  const q = raw.toLowerCase();
  if (/business|company|team|workflow|integrat|customer support|automation/.test(q)) return 'IIA Business helps organizations identify a real workflow to improve, plan an AI implementation, and test a measurable pilot before scaling. You can explore workflow audits, business pilot sprints, and ongoing AI support on the IIA Business page.';
  if (/pdf|study|quiz|exam|student|question|school|learn/.test(q)) return 'StudyPDF is for learning from your own material. Open StudyPDF, upload a PDF, generate practice questions, take the quiz, and review your performance. It is a separate product from IIA.';
  if (/price|cost|pay|subscription|free/.test(q)) return 'You can start exploring IIA and StudyPDF without confusing them with the business implementation services. IIA Business lists service options and prices on its own page. Check each product page for its current features and availability.';
  if (/document|upload|file|rewrite|review/.test(q)) return 'IIA is designed to help with AI-assisted work and document tasks. IIA Business also offers a Review & Rewrite flow for business materials. StudyPDF focuses specifically on turning study PDFs into quizzes.';
  if (/iia|assistant|what can|what is|help/.test(q)) return 'IIA means Integrated Intelligence Agent. It brings AI assistance to everyday tasks, while IIA Business focuses on practical AI implementation for organizations. StudyPDF is the separate learning and exam-practice product. Choose a product card above to open it.';
  return 'I can explain the products and help you choose where to go. Ask me about IIA, IIA Business, StudyPDF, PDF quizzes, document review, workflow automation, or pricing. For account-specific help or a task that needs the live product, open that product using the cards above.';
};

export default function HomePage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'dia', text: 'Hi, I’m Dia, your guide to Integrated Intelligence Agent. I can explain what each product does and help you choose the right place to start. What would you like to know?' },
  ]);
  const [busy, setBusy] = useState(false);
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setMessages((items) => [...items, { role: 'you', text }]);
    setQuestion('');
    setBusy(true);
    window.setTimeout(() => {
      setMessages((items) => [...items, { role: 'dia', text: answer(text) }]);
      setBusy(false);
    }, 250);
  }
  return (
    <main className="portal-page">
      <header className="portal-nav">
        <a className="portal-brand" href="/" aria-label="Integrated Intelligence Agent home"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a>
        <nav><a href="#products">Products</a><a href="#business">For Business</a><a href="#dia">Ask Dia</a><a className="portal-nav-cta" href="https://iia.duckdns.org">Open IIA <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> INTEGRATED INTELLIGENCE AGENT</div>
          <h1>Make intelligence<br /><span>work for you.</span></h1>
          <p>AI tools for learning, thinking, and getting real work done. Explore the products, understand the benefits, and choose the right place to begin.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="#products">Explore products <span>↓</span></a><a className="portal-button portal-button-quiet" href="#dia">Talk to Dia <span>✦</span></a></div>
          <div className="portal-proof"><span>✦</span> One place to understand your AI tools</div>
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
        <div className="portal-section-heading"><div className="portal-eyebrow">THE IIA ECOSYSTEM</div><h2>One mission. <span>Purpose-built tools.</span></h2><p>Choose the experience that matches what you want to do.</p></div>
        <div className="portal-product-grid">
          {products.map((product, index) => <article className={`portal-product-card ${index === 1 ? 'portal-product-featured' : ''}`} key={product.name}><div className="portal-card-top"><span className="portal-product-icon">{product.icon}</span><span className="portal-product-tag">{product.tag}</span></div><h3>{product.name}</h3><p>{product.description}</p><a href={product.href}>{product.action} <span>↗</span></a></article>)}
        </div>
      </section>

      <section className="portal-business" id="business"><div className="portal-business-art"><div className="portal-business-ring"/><div className="portal-business-center">IIA<span>BUSINESS</span></div><div className="portal-business-node node-a">Workflow</div><div className="portal-business-node node-b">AI tools</div><div className="portal-business-node node-c">Outcomes</div></div><div className="portal-business-copy"><div className="portal-eyebrow">BUILT FOR REAL-WORLD RESULTS</div><h2>Your business doesn’t need more AI hype. <span>It needs useful outcomes.</span></h2><p>IIA Business helps teams identify repetitive work, review and improve business materials, plan integrations, and test practical AI solutions with clear success measures.</p><ul><li>Start with one real business problem</li><li>Plan around tools and data you already use</li><li>Keep people in control and measure results</li></ul><a className="portal-button portal-button-primary" href="https://iia.duckdns.org/business">Explore IIA Business <span>↗</span></a></div></section>

      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure where to start? Ask Dia to explain the IIA products, compare use cases, and point you to the right tool.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with StudyPDF?')}>What is StudyPDF?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p></div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about IIA..." aria-label="Ask Dia a question" maxLength={500}/><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia provides product guidance. Open a product for its full features.</div></div>
      </section>
      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a><p>Useful AI for learning, thinking, and real work.</p><div><a href="https://iia.duckdns.org">IIA</a><a href="https://iia.duckdns.org/business">IIA Business</a><a href="https://studypdf.duckdns.org">StudyPDF</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>
    </main>
  );
}
