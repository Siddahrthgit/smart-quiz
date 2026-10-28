'use client';

import { FormEvent, useState } from 'react';

type Message = { role: 'dia' | 'you'; text: string };
const products = [
  { name: 'IIA AI Workspace', tag: 'AI assistant', description: 'Ask questions, work with documents, get explanations, and turn complex tasks into manageable steps.', href: 'https://iia.duckdns.org', action: 'Open IIA', icon: '✦' },
  { name: 'IIA Business', tag: 'For teams & companies', description: 'Practical AI implementation: workflow audits, review and rewrite, integration planning, and measurable business pilots.', href: 'https://iia.duckdns.org/business', action: 'Explore IIA Business', icon: '▦' },
  { name: 'IIA Learn Space', tag: 'Study & exam practice', description: 'Turn study PDFs into practice questions, take quizzes, review answers, and build stronger study habits.', href: 'https://iiagenerate.duckdns.org', action: 'Open IIA Learn Space', icon: '▤' },
];

const catalogue = [
  { category: 'Applications & Products', description: 'Explore the IIA ecosystem and its 1,000 service catalogue listings. Catalogue entries are not all live; check each status before relying on availability.', items: [
    { name: 'IIA AI Workspace', features: 'AI chat and assistance for questions, explanations, planning, and supported document tasks.', price: 'Planned Full Services: NPR 150/use, NPR 1,000/month, or NPR 5,000/year; availability must be confirmed', status: 'Open product; verify live features and plans', href: 'https://iia.duckdns.org' },
    { name: 'IIA Business', features: 'Business workflow discovery, document Review & Rewrite, implementation planning, and custom AI pilot projects.', price: 'NPR 1,200/month proposed for the product plan; custom implementation quoted separately', status: 'Business service; confirm scope and subscription availability', href: 'https://iia.duckdns.org/business' },
    { name: 'IIA Learn Space', features: 'Study from PDFs, generate practice questions, take quizzes, and review answers. It remains a dedicated learning product within the IIA ecosystem.', price: 'Current subscription and question-pack prices must be confirmed before checkout.', status: 'Learning product; verify live availability', href: 'https://iiagenerate.duckdns.org' },
    { name: 'IIA Service Catalogue', features: 'Search 1,000 planned service listings across 20 categories, including business, study, document, engineering, and automation workflows.', price: 'Proposed: NPR 150/use, NPR 1,000/month, or NPR 5,000/year (USD estimates on the catalogue)', status: 'Catalogue only — listings are not all implemented', href: '/services' },
  ]},
  { category: 'For Students & Learning', description: 'Study support, exam preparation, writing, and revision.', items: [
    { name: 'PDF Question Packs', features: 'Practice-question packs for independent revision and exam preparation.', price: 'Previously proposed: NPR 100 for 2 sessions, NPR 500 for 10, or NPR 3,000 for 30; confirm availability', status: 'Proposed packs; check StudyPDF before purchase', href: 'https://studypdf.duckdns.org' },
    { name: 'AI Notes & Essay Writing', features: 'Draft essays, summaries, revision notes, outlines, and study explanations.', price: 'Use limits and pricing depend on the active IIA plan', status: 'AI assistance; individual workflows need verification', href: 'https://iia.duckdns.org' },
    { name: 'Study Planning & Exam Revision', features: 'Create study schedules, revision checklists, topic summaries, and practice plans.', price: 'Included only where supported by the active IIA plan; service catalogue target is NPR 150/use', status: 'Planning assistance; verify workflow availability', href: '/services' },
  ]},
  { category: 'Documents, Writing & Research', description: 'Work with written material, reports, and information.', items: [
    { name: 'Document Review & Rewrite', features: 'Improve clarity, structure, tone, consistency, and professional wording in supplied text.', price: 'IIA Business proposed at NPR 1,200/month; standalone work quoted by scope', status: 'Review flow and file support must be checked in the live product', href: 'https://iia.duckdns.org/business' },
    { name: 'Document & Presentation Studio', features: 'Create reports, proposals, letters, presentation content, and structured business documents.', price: 'Proposed from NPR 250 per document; export features need verification', status: 'Planned — confirm supported formats before ordering', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Document%20and%20Presentation%20Studio' },
    { name: 'Research & Analysis Assistant', features: 'Organize source material, compare options, summarize evidence, and prepare structured findings.', price: 'Service catalogue target: NPR 150/use; availability not guaranteed', status: 'AI-assisted analysis; check output and sources', href: '/services' },
  ]},
  { category: 'Creative AI', description: 'Planned creative tools for learning, social media, and product work.', items: [
    { name: 'AI Image Studio', features: 'Planned illustrations, posters, product concepts, and educational visuals from prompts.', price: 'Pricing not set; credit-based pricing may be considered', status: 'Coming soon — generation provider not yet verified', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20AI%20Image%20Studio' },
    { name: 'AI Video Studio', features: 'Planned text-to-video, image animation, short educational videos, marketing clips, captions, and storyboards.', price: 'Pricing not set; planned credit packs', status: 'Coming soon — video API not yet connected', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20AI%20Video%20Studio' },
  ]},
  { category: 'For Engineers & Infrastructure', description: 'Engineering documentation and project support, with qualified human review.', items: [
    { name: 'Drawing & PDF Analysis', features: 'Summarize specifications, extract visible text, and flag drawing items for human checking.', price: 'Custom quote after scope review', status: 'Depends on file/vision support; verify before sale', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Drawing%20Analysis' },
    { name: 'CAD & Sketch Assistant', features: 'Planned sketch interpretation and help creating simple compatible 2D CAD files.', price: 'Coming soon; price not set', status: 'Coming soon — not a replacement for AutoCAD or SketchUp', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20CAD%20Assistant' },
    { name: 'Structural Analysis Assistant', features: 'Planned preliminary calculation support, load-path explanations, and help interpreting analysis results.', price: 'Coming soon; price not set', status: 'Requires validated calculation tools and qualified engineer review', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Structural%20Analysis' },
    { name: 'AI Project Analysis', features: 'Planned review of project scope, BOQs, budgets, schedules, risks, progress reports, specifications, and drawing packages.', price: 'Custom quote after project scope review', status: 'Planned — validate project workflow before sale', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20AI%20Project%20Analysis' },
    { name: 'Quantity Surveying & Cost Control', features: 'Planned assistance with BOQ organization, quantity records, cost summaries, and commercial documentation.', price: 'Service catalogue target: NPR 150/use; custom scope quoted separately', status: 'AI support only; quantities and estimates need professional verification', href: '/services' },
  ]},
  { category: 'For Businesses & Teams', description: 'Practical AI adoption and operational improvement.', items: [
    { name: 'AI Workflow Audit & Implementation', features: 'Identify repetitive tasks, map current workflows, prioritize automation, and plan a measurable pilot.', price: 'Custom quote after workflow assessment', status: 'Consulting service — scope confirmed before payment', href: 'https://iia.duckdns.org/business' },
    { name: 'AI API & Automation', features: 'Plan integrations, automate repetitive workflows, and scope custom API solutions.', price: 'Proposed API credit packs from NPR 500; implementation quoted separately', status: 'Depends on configured APIs, permissions, and operating costs', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20Business%20API%20and%20Automation' },
    { name: 'Websites, Software & Product Design', features: 'Plan website features, user journeys, product requirements, test cases, and implementation roadmaps.', price: 'Custom quote based on project scope', status: 'Project service; delivery scope agreed in advance', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20website%20and%20software%20services' },
    { name: 'Marketing & Brand Growth', features: 'Plan brand positioning, campaign ideas, social content, and measurement frameworks.', price: 'Custom quote; no fixed public price yet', status: 'Planning service; outcomes depend on execution', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20marketing%20services' },
    { name: 'Security, Privacy & AI Governance', features: 'Plan access controls, privacy checks, risk registers, and responsible AI workflows.', price: 'Custom quote after requirements review', status: 'Advisory only; not a substitute for a formal security audit', href: 'https://wa.me/9779844430032?text=I%27m%20interested%20in%20IIA%20security%20and%20governance%20services' },
  ]},
];

const answer = (raw: string) => {
  const q = raw.toLowerCase();
  if (/business|company|team|workflow|integrat|customer support|automation/.test(q)) return 'IIA Business helps organizations identify a real workflow to improve, plan an AI implementation, and test a measurable pilot before scaling. You can explore workflow audits, business pilot sprints, and ongoing AI support on the IIA Business page.';
  if (/pdf|study|quiz|exam|student|question|school|learn/.test(q)) return 'IIA Learn Space is the dedicated learning product for working from study PDFs, generating practice questions, taking quizzes, and reviewing answers. Open IIA Learn Space to check current availability.';
  if (/price|cost|pay|subscription|free|pro|unlimited/.test(q)) return 'The proposed IIA Pro plan is NPR 1,000 per month for broad, unlimited standard chat and multitasking subject to fair-use rules. This is not an active subscription yet: checkout, account entitlements, service coverage, and provider/API limits must be implemented and tested before purchase. Specialist services and high-cost media/API tasks may have separate limits.';
  if (/video|image|cad|autocad|sketch|structur|drawing|engineer/.test(q)) return 'The catalogue includes planned Image Studio, Video Studio, CAD and Structural Analysis tools. They are labelled Coming Soon until the required specialist providers and engineering validation are connected. Ask about a current product or contact IIA for availability.';
  if (/document|upload|file|rewrite|review/.test(q)) return 'IIA is designed to help with AI-assisted work and document tasks. IIA Business also offers a Review & Rewrite flow for business materials. IIA Learn Space focuses specifically on turning study PDFs into quizzes.';
  if (/iia|assistant|what can|what is|help/.test(q)) return 'IIA means Integrated Intelligence Agent. It brings AI assistance to everyday tasks, while IIA Business focuses on practical AI implementation for organizations. IIA Learn Space is the dedicated learning and exam-practice product. Choose a product card above to open it.';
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
        <nav><a href="#products">Products</a><a href="/services">1,000 services</a><a href="#catalogue">Pricing & services</a><a href="#business">For Business</a><a href="#dia">Ask Dia</a><a className="portal-nav-cta" href="https://iia.duckdns.org">Open IIA <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> INTEGRATED INTELLIGENCE AGENT</div>
          <h1>Make intelligence<br /><span>work for you.</span></h1>
          <p>AI tools for learning, thinking, and getting real work done. Explore the products, understand the benefits, and choose the right place to begin.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="#products">Explore IIA AI products <span>↓</span></a><a className="portal-button portal-button-quiet" href="/services">Browse 1,000 services <span>↗</span></a><a className="portal-button portal-button-quiet" href="#pricing">Explore Pro pricing <span>↗</span></a><a className="portal-button portal-button-quiet" href="#dia">Talk to Dia <span>✦</span></a></div>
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
        <div className="portal-section-heading"><div className="portal-eyebrow">THE IIA ECOSYSTEM</div><h2>One mission. <span>Purpose-built tools.</span></h2><p>Explore every project, compare the proposed pricing, and open the product or service that fits your goal.</p></div>
        <div className="portal-product-grid">
          {products.map((product, index) => <article className={`portal-product-card ${index === 1 ? 'portal-product-featured' : ''}`} key={product.name}><div className="portal-card-top"><span className="portal-product-icon">{product.icon}</span><span className="portal-product-tag">{product.tag}</span></div><h3>{product.name}</h3><p>{product.description}</p><a href={product.href}>{product.action} <span>↗</span></a></article>)}
        </div>
      </section>

      <section className="portal-pricing" id="pricing"><div className="portal-section-heading"><div className="portal-eyebrow">IIA PRO</div><h2>More room to get things done.</h2><p>Simple proposed pricing for regular IIA use. Subscription billing and entitlements must be activated before this offer can be purchased.</p></div><div className="portal-pricing-card"><div className="portal-pricing-copy"><span className="portal-product-tag">PRO · PROPOSED PLAN</span><h3>IIA Pro</h3><p>For people who use IIA regularly for questions, planning, document assistance, and multitasking.</p><ul><li>Unlimited standard IIA chat, subject to fair use</li><li>Multitasking across supported workflows</li><li>Access to available standard IIA features</li><li>Explore the 1,000-entry service catalogue</li></ul><small>Fair-use policy applies. Advanced API calls, image/video generation, third-party provider charges, and specialist services may have separate limits or prices. Not available for purchase until checkout and plan enforcement are live.</small></div><div className="portal-pricing-amount"><span>Monthly subscription</span><strong>NPR 1,000</strong><span>/ month</span><a className="portal-button portal-button-primary" href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%27m%20interested%20in%20the%20proposed%20IIA%20Pro%20plan%20at%20NPR%201000%20per%20month.%20Please%20confirm%20availability%20and%20fair-use%20terms." target="_blank" rel="noreferrer">Ask about Pro ↗</a></div></div></section>\n\n      <section className="portal-products portal-catalogue" id="catalogue">
        <div className="portal-section-heading"><div className="portal-eyebrow">EXPLORE THE FULL CATALOGUE</div><h2>Tools for every kind of work.</h2><p>Browse by audience. This is the project directory and pricing guide for IIA, IIA Business, StudyPDF, and planned tools. Proposed prices are not active checkout offers; Coming Soon items are not available yet.</p></div>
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

      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure where to start? Ask Dia to explain the IIA products, compare use cases, and point you to the right tool.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with IIA Learn Space?')}>What is StudyPDF?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p></div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about IIA..." aria-label="Ask Dia a question" maxLength={500}/><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia provides product guidance. Open a product for its full features.</div></div>
      </section>
      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span>integrated<span className="portal-brand-accent">ia</span></span></a><p>Useful AI for learning, thinking, and real work.</p><div><a href="https://iia.duckdns.org">IIA</a><a href="https://iia.duckdns.org/business">IIA Business</a><a href="https://iiagenerate.duckdns.org">IIA Learn Space</a></div><small>© {new Date().getFullYear()} Integrated Intelligence Agent</small></footer>
    </main>
  );
}
