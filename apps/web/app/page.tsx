'use client';

import { FormEvent, useState } from 'react';

type Message = { role: 'dia' | 'you'; text: string };
const products = [
  { name: 'IIA AI Workspace', tag: 'AI assistant', description: 'Ask questions, work with documents, get explanations, and turn complex tasks into manageable steps.', href: 'https://iia.duckdns.org', action: 'Open IIA', icon: '✦' },
  { name: 'IIA Business', tag: 'For teams & companies', description: 'Practical AI implementation: workflow audits, review and rewrite, integration planning, and measurable business pilots.', href: 'https://iia.duckdns.org/business', action: 'Explore IIA Business', icon: '▦' },
  { name: 'StudyPDF', tag: 'Study & exam practice', description: 'Use your own study material to create practice questions, take quizzes, and review your results.', href: 'https://studypdf.duckdns.org', action: 'Open StudyPDF', icon: '▤' },
];

const catalogue = [
  { category: 'For Students', description: 'Learn, revise, and prepare for exams.', items: [
    { name: 'StudyPDF', features: 'Study from PDFs, generate practice questions, take quizzes, and review results.', price: 'Visit StudyPDF for current options', status: 'Existing product', href: 'https://studypdf.duckdns.org' },
    { name: 'AI Notes & Essay Writing', features: 'Draft essays, summaries, revision notes, outlines, and study explanations.', price: 'Included subject to IIA usage limits; confirm current plan', status: 'AI assistance available; verify each workflow', href: 'https://iia.duckdns.org' },
    { name: 'PDF Question Packs', features: 'Practice-question packs for independent revision and exam preparation.', price: 'Proposed from NPR 100 per pack', status: 'Confirm availability before purchase', href: 'https://studypdf.duckdns.org' },
  ]},
  { category: 'Creative AI', description: 'Create visual content for learning, social media, and products.', items: [
    { name: 'AI Image Studio', features: 'Generate illustrations, posters, product concepts, and educational visuals from prompts.', price: 'Planned: credit-based pricing to be confirmed', status: 'Coming soon — generation provider not yet verified', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20AI%20Image%20Studio' },
    { name: 'AI Video Studio', features: 'Planned text-to-video, image animation, short educational videos, marketing clips, captions, and storyboards.', price: 'Planned: credit packs; price not set', status: 'Coming soon — video API not yet connected', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20AI%20Video%20Studio' },
    { name: 'Document & Presentation Studio', features: 'Create structured reports, proposals, letters, and presentation content; DOCX/PDF export depends on implementation.', price: 'Proposed from NPR 250 per document', status: 'Requires workflow/export verification', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Document%20Studio' },
  ]},
  { category: 'For Engineers & Designers', description: 'Engineering assistance with human review for safety-critical work.', items: [
    { name: 'Drawing & PDF Analysis', features: 'Summarize specifications, extract visible text, review drawings, and flag items for human checking.', price: 'Custom quote after scope review', status: 'Capability depends on file/vision support; verify before sale', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Drawing%20Analysis' },
    { name: 'CAD & Sketch Assistant', features: 'Planned sketch interpretation and assistance creating simple compatible 2D CAD files.', price: 'Coming soon; pricing not set', status: 'Coming soon — not a replacement for AutoCAD or SketchUp', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20CAD%20Assistant' },
    { name: 'Structural Analysis Assistant', features: 'Planned preliminary calculations, load-path explanations, and help interpreting analysis results.', price: 'Coming soon; pricing not set', status: 'Requires validated calculation tools and qualified engineer review', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Structural%20Analysis' },
    { name: 'AI Project Analysis', features: 'Planned analysis of project scope, BOQs, budgets, schedules, risks, progress reports, specifications, and drawing packages, with findings organized into an actionable review.', price: 'Custom quote after project scope review', status: 'Planned — project workflow and document checks must be validated before sale', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20AI%20Project%20Analysis' },
  ]},
  { category: 'For Businesses', description: 'Practical AI services and tools for teams and organizations.', items: [
    { name: 'IIA Business', features: 'Workflow audits, document review and rewrite, AI implementation planning, and custom business pilots.', price: 'Custom quote; subscription proposal needs confirmation', status: 'Service offering; scope and terms confirmed before payment', href: 'https://iia.duckdns.org/business' },
    { name: 'AI API & Automation', features: 'Plan integrations, automate repetitive workflows, and scope custom API solutions.', price: 'Proposed API credit packs from NPR 500; custom work quoted separately', status: 'Depends on configured API, access, and operating costs', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Business%20API%20and%20Automation' },
    { name: 'IIA Workspace', features: 'AI chat and assistance for questions, explanations, and supported document tasks.', price: 'Proposed NPR 1,200/month; verify active plan before purchase', status: 'Existing product; live capabilities and plan limits need audit', href: 'https://iia.duckdns.org' },
  ]},
];

const answer = (raw: string) => {
  const q = raw.toLowerCase();
  if (/business|company|team|workflow|integrat|customer support|automation/.test(q)) return 'IIA Business helps organizations identify a real workflow to improve, plan an AI implementation, and test a measurable pilot before scaling. You can explore workflow audits, business pilot sprints, and ongoing AI support on the IIA Business page.';
  if (/pdf|study|quiz|exam|student|question|school|learn/.test(q)) return 'StudyPDF is for learning from your own material. Open StudyPDF, upload a PDF, generate practice questions, take the quiz, and review your performance. It is a separate product from IIA.';
  if (/price|cost|pay|subscription|free/.test(q)) return 'You can start exploring IIA and StudyPDF without confusing them with the business implementation services. IIA Business lists service options and prices on its own page. Check each product page for its current features and availability.';
  if (/video|image|cad|autocad|sketch|structur|drawing|engineer/.test(q)) return 'The catalogue includes planned Image Studio, Video Studio, CAD and Structural Analysis tools. They are labelled Coming Soon until the required specialist providers and engineering validation are connected. Ask about a current product or contact IIA for availability.';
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
        <nav><a href="#products">Products</a><a href="/services">1,000 services</a><a href="#catalogue">Products</a><a href="#business">For Business</a><a href="#dia">Ask Dia</a><a className="portal-nav-cta" href="https://iia.duckdns.org">Open IIA <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> INTEGRATED INTELLIGENCE AGENT</div>
          <h1>Make intelligence<br /><span>work for you.</span></h1>
          <p>AI tools for learning, thinking, and getting real work done. Explore the products, understand the benefits, and choose the right place to begin.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="#products">Explore products <span>↓</span></a><a className="portal-button portal-button-quiet" href="/services">Browse 1,000 services <span>↗</span></a><a className="portal-button portal-button-quiet" href="#dia">Talk to Dia <span>✦</span></a></div>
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

      <section className="portal-products portal-catalogue" id="catalogue">
        <div className="portal-section-heading"><div className="portal-eyebrow">EXPLORE THE FULL CATALOGUE</div><h2>Tools for every kind of work.</h2><p>Browse by audience. Prices marked proposed are estimates, not confirmed checkout prices. Features marked Coming Soon are not available yet.</p></div>
        {catalogue.map((group) => <div className="portal-catalogue-group" key={group.category}>
          <div className="portal-catalogue-heading"><h3>{group.category}</h3><p>{group.description}</p></div>
          <div className="portal-product-grid">{group.items.map((item) => <article className="portal-product-card portal-catalogue-card" key={item.name}>
            <div className="portal-card-top"><span className="portal-product-icon">✦</span><span className="portal-product-tag">{item.status}</span></div>
            <h3>{item.name}</h3><p>{item.features}</p><p className="portal-product-price">{item.price}</p>
            <a href={item.href} target={item.href.startsWith('https://wa.me/') ? '_blank' : undefined} rel={item.href.startsWith('https://wa.me/') ? 'noreferrer' : undefined}>{item.status.startsWith('Coming soon') ? 'Ask about availability' : 'Explore / enquire'} <span>↗</span></a>
          </article>)}</div>
        </div>)}
        <div className="portal-catalogue-contact"><div><b>Want to buy or discuss a custom solution?</b><p>Message IntegratedIA on WhatsApp. We’ll confirm current availability, scope, and final price before payment.</p></div><a className="portal-button portal-button-primary" href="https://wa.me/9779844430032?text=Hello%20IntegratedIA%2C%20I%27d%20like%20to%20ask%20about%20your%20products%20and%20pricing." target="_blank" rel="noreferrer">Enquire on WhatsApp ↗</a></div>
      </section>

      <section className="portal-business" id="business"><div className="portal-business-art"><div className="portal-business-ring"/><div className="portal-business-center">IIA<span>BUSINESS</span></div><div className="portal-business-node node-a">Workflow</div><div className="portal-business-node node-b">AI tools</div><div className="portal-business-node node-c">Outcomes</div></div><div className="portal-business-copy"><div className="portal-eyebrow">BUILT FOR REAL-WORLD RESULTS</div><h2>Your business doesn’t need more AI hype. <span>It needs useful outcomes.</span></h2><p>IIA Business helps teams identify repetitive work, review and improve business materials, plan integrations, and test practical AI solutions with clear success measures.</p><ul><li>Start with one real business problem</li><li>Plan around tools and data you already use</li><li>Keep people in control and measure results</li></ul><a className="portal-button portal-button-primary" href="https://iia.duckdns.org/business">Explore IIA Business <span>↗</span></a></div></section>

      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure where to start? Ask Dia to explain the IIA products, compare use cases, and point you to the right tool.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with StudyPDF?')}>What is StudyPDF?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p></div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about IIA..." aria-label="Ask Dia a question" maxLength={500}/><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia provides product guidance. Open a product for its full features.</div></div>
      </section>
      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a><p>Useful AI for learning, thinking, and real work.</p><div><a href="https://iia.duckdns.org">IIA</a><a href="https://iia.duckdns.org/business">IIA Business</a><a href="https://studypdf.duckdns.org">StudyPDF</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>
    </main>
  );
}
