'use client';

import { FormEvent, useState } from 'react';
import WorkShowcase from './WorkShowcase';

type DiaSource = { title: string; url: string };
type Message = { role: 'dia' | 'you'; text: string; sources?: DiaSource[] };
const products = [
  { name: 'AI Shop', tag: 'Ready-made AI products', description: 'Discover ready-to-use products, templates, study resources and scoped services. Check what is available, what it includes and its price before you buy.', href: '/shop', action: 'Explore AI Shop', icon: '◇' },
  { name: 'Dia Assistant', tag: 'Your everyday AI companion', description: 'Plan, learn, research and move supported everyday tasks forward with one assistant and a workspace for your work.', href: '/dia', action: 'Start with Dia', icon: '✦' },
  { name: 'AI Customization & Creation', tag: 'Make it work your way', description: 'Describe your project or workflow and let Dia help scope and customize supported outputs. Advanced app generation is being developed and is not yet an unlimited live capability.', href: '/dia', action: 'Plan a project with Dia', icon: '⌘' },
];


export default function HomePage() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'dia', text: 'Hi, I’m Dia. Tell me what you need to get done — a question, problem, document, plan, research task, or project. I’ll work out the best way to help instead of making you choose a tool first.' },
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
        <a className="portal-brand" href="/" aria-label="Dia4AI home"><span className="portal-brand-mark">i</span><span><strong>Dia4AI</strong><small>Your AI. Your work. Your way.</small></span></a>
        <nav aria-label="Main navigation"><a href="/shop">AI Shop</a><a href="#work-examples">Examples</a><a href="#products">Products</a><a href="/services">Services</a><a href="#pricing">Pricing</a><a href="#business">For Business</a><a href="/dia">Ask Dia</a><a href="/support">Support</a><a className="portal-nav-cta" href="/dia">Open Dia <span>↗</span></a></nav>
      </header>

      <section className="portal-hero">
        <div className="portal-orb portal-orb-one" /><div className="portal-orb portal-orb-two" />
        <div className="portal-hero-copy">
          <div className="portal-eyebrow"><span className="portal-live-dot" /> DIA4AI · YOUR UNIFIED AI ECOSYSTEM</div>
          <h1>Make intelligence<br /><span>work for you.</span></h1>
          <p>Describe the work you are trying to do. Dia can help with questions, planning and supported tasks, then guide you toward a useful next step. Explore real-looking sample layouts below before you begin.</p>
          <div className="portal-hero-actions"><a className="portal-button portal-button-primary" href="/dia">Tell Dia what you need <span>↘</span></a><a className="portal-button portal-button-quiet" href="/shop">Browse AI Shop <span>↗</span></a><a className="portal-button portal-button-quiet" href="#work-examples">See example work <span>↓</span></a></div>
          <div className="portal-proof"><span>✦</span> Buy it. Use it. Customize it. Build it.</div>
        </div>
        <div className="portal-hero-visual" aria-label="AI workspace illustration">
          <div className="portal-glow" />
          <div className="portal-window"><div className="portal-window-top"><span/><span/><span/><b>IIA / workspace</b></div><div className="portal-window-body"><div className="portal-mini-mark">✦</div><div className="portal-window-label">YOUR AI WORKSPACE</div><div className="portal-window-title">What can we solve<br/>together today?</div><div className="portal-window-line long"/><div className="portal-window-line short"/><div className="portal-window-prompt"><span>Ask IIA anything...</span><b>↑</b></div></div></div>
          <div className="portal-float portal-float-top"><span>✦</span><div><b>Think clearly</b><small>Understand complex ideas</small></div></div>
          <div className="portal-float portal-float-bottom"><span>↗</span><div><b>Do meaningful work</b><small>Turn ideas into next steps</small></div></div>
        </div>
      </section>

      <section className="portal-value-strip"><div><b>AI Shop</b><span>Ready-made products you can use</span></div><div><b>AI Assistant</b><span>Support across your working day</span></div><div><b>Customize &amp; Create</b><span>Adapt workflows and build solutions</span></div></section>

      <WorkShowcase />

      <section className="portal-products" id="products">
        <div className="portal-section-heading"><div className="portal-eyebrow">START WITH YOUR NEED</div><h2>Don’t choose the tool. <span>Tell Dia the job.</span></h2><p>Describe the outcome you want in ordinary language. Dia should help you solve the need first; the Shop and specialized workspaces remain available when you want them.</p></div>
        <div className="portal-product-grid">
          {products.map((product, index) => <article className={`portal-product-card ${index === 0 ? 'portal-product-featured' : ''}`} key={product.name}><div className="portal-card-top"><span className="portal-product-icon">{product.icon}</span><span className="portal-product-tag">{product.tag}</span></div><h3>{product.name}</h3><p>{product.description}</p><a href={product.href}>{product.action} <span>↗</span></a></article>)}
        </div>
      </section>

      <section className="portal-pricing" id="pricing">
        <div className="portal-section-heading">
          <div className="portal-eyebrow">DIA4AI PRO</div>
          <h2>One platform. <span>One complete subscription.</span></h2>
          <p>Dia4AI Pro is the single unified subscription. All available Pro-enabled capabilities are included as they are released and verified.</p>
        </div>
        <div className="portal-plan-grid">
          <article className="portal-plan-card portal-plan-card-featured">
            <span className="portal-product-tag">IIA PRO · 30 DAYS</span>
            <h3>Dia4AI Pro</h3>
            <div className="portal-plan-price">NPR 1,500 <span>/ 30 days</span></div>
            <p>One subscription for currently released Dia4AI capabilities across the Shop, Dia Assistant, learning, creation and supported project workflows.</p>
            <ul>
              <li>All currently released Pro-enabled capabilities</li>
              <li>Dia assistant and supported project workflows</li>
              <li>New capabilities included as they become available and verified</li>
              <li>Fair-use, safety, provider-quota and file-size limits apply</li>
            </ul>
            <a className="portal-button portal-button-primary" href="/business/review">Open Dia4AI Pro checkout <span>↗</span></a>
            <small>Access is activated only after server-side Khalti payment verification. Planned capabilities are not represented as working features.</small>
          </article>
        </div>
      </section>      <section className="portal-services-teaser" id="spaces">
        <div className="portal-services-copy">
          <div className="portal-eyebrow">CHOOSE YOUR SPACE</div>
          <h2>One platform. <span>Three ways to get work done.</span></h2>
          <p>Buy a ready-made product, ask Dia to support your everyday work, or start a project and customize a solution around your needs. Business and learning spaces provide focused work areas within the same ecosystem.</p>
          <div className="portal-services-actions">
            <a className="portal-button portal-button-primary" href="/dia">Customize a project with Dia <span>↗</span></a>
            <a className="portal-button portal-button-quiet" href="/business/workspace">Open Business Space <span>↗</span></a>
            <a className="portal-button portal-button-quiet" href="/learn">Open Learn Space <span>↗</span></a>
          </div>
        </div>
        <div className="portal-services-stats">
          <div><strong>Business</strong><span>Manage work and operations</span></div>
          <div><strong>Learners</strong><span>Study, practice and create</span></div>
          <small>Sign in to access your workspace and the tools available to your account.</small>
        </div>
      </section>

      <section className="portal-business" id="business"><div className="portal-business-art"><div className="portal-business-ring"/><div className="portal-business-center">IIA<span>BUSINESS</span></div><div className="portal-business-node node-a">Workflow</div><div className="portal-business-node node-b">AI tools</div><div className="portal-business-node node-c">Outcomes</div></div><div className="portal-business-copy"><div className="portal-eyebrow">BUILT FOR REAL-WORLD RESULTS</div><h2>Your business doesn’t need more AI hype. <span>It needs useful outcomes.</span></h2><p>IIA Business helps teams identify repetitive work, review and improve business materials, plan integrations, and test practical AI solutions with clear success measures.</p><ul><li>Start with one real business problem</li><li>Plan around tools and data you already use</li><li>Keep people in control and measure results</li></ul><a className="portal-button portal-button-primary" href="/business">Explore IIA Business <span>↗</span></a></div></section>

      <section className="portal-platform" id="features">
        <div className="portal-section-heading">
          <div className="portal-eyebrow">WHY CHOOSE IIA</div>
          <h2>A platform designed for <span>clarity, efficiency, and growth.</span></h2>
          <p>Our platform helps individuals and teams stay organized, focused, and productive. With personalized dashboards, users can manage their workflows, track progress, save important information, and access everything they need in one place. From task completion to document management, our system is built to simplify daily operations and improve performance.</p>
        </div>
        <div className="portal-platform-grid">
          <article><span>▦</span><h3>Personalized Workflow Dashboard</h3><h4>Your work, your progress, your way.</h4><p>Your workspace brings together the tools and records currently available to your account. Saved items and progress depend on the specific workflow and its storage support.</p></article>
          <article><span>◇</span><h3>Secure Payments</h3><h4>Simple, secure, and reliable payments.</h4><p>IIA Pro checkout currently uses server-side Khalti payment verification. Access is activated only after the provider confirms a completed payment.</p></article>
          <article><span>✦</span><h3>Smart Assistance</h3><h4>Guidance that moves you forward.</h4><p>A personal assistant is built into the experience to help users understand next steps, stay informed, and navigate workflows with clarity. Dia helps reduce confusion and saves time across supported tasks.</p></article>
          <article><span>▤</span><h3>Learning Platform</h3><h4>Learn at your own pace.</h4><p>IIA Learn Space helps make education clear and organized. Users can work with study PDFs, practice questions, review answers, and track their learning progress.</p></article>
          <article><span>◉</span><h3>Built for Accessibility</h3><h4>Designed to be easy for everyone.</h4><p>We focus on creating a platform that is clear, accessible, and easy to understand, with intuitive design, simple navigation, and a responsive experience across devices.</p></article>
          <article><span>↓</span><h3>Download and Export</h3><h4>Everything ready when you need it.</h4><p>Users can save their work, download supported files, export available reports, and keep important documents accessible whenever needed. Available formats depend on each workflow.</p></article>
        </div>
        <div className="portal-key-features">
          <div><div className="portal-eyebrow">KEY FEATURES</div><h3>Everything you need <span>in one place.</span></h3></div>
          <ul><li>Personal dashboard for every workflow</li><li>Clear, step-by-step guidance</li><li>Payment verification before Pro access is activated</li><li>Data saving and progress tracking</li><li>Download and export supported files</li><li>Personal assistant support from Dia</li><li>Structured learning platform</li><li>Accessible and user-friendly experience</li></ul>
        </div>
      </section>
      <section className="portal-final-cta">
        <div className="portal-eyebrow">YOUR NEXT STEP STARTS HERE</div>
        <h2>Ready to transform the way you work?</h2>
        <p>Bring your workflows, learning, and AI assistance together with Dia4AI.</p>
        <a className="portal-button portal-button-primary" href="/dia">Start today <span>↗</span></a>
      </section>

      <section className="portal-dia-section" id="dia"><div className="portal-dia-intro"><div className="portal-dia-avatar">d<span>✦</span></div><div className="portal-eyebrow">YOUR PRODUCT GUIDE</div><h2>Meet Dia.</h2><p>Not sure which product or service fits your task? Ask Dia to compare the options and guide you to the right starting point.</p><div className="portal-suggested"><span>Try asking</span><button type="button" onClick={() => setQuestion('How can IIA Business help a small company?')}>How can IIA help a business?</button><button type="button" onClick={() => setQuestion('What can I do with IIA Learn Space?')}>What can IIA Learn Space do?</button><button type="button" onClick={() => setQuestion('Which product should I start with?')}>Which product is right for me?</button></div></div>
        <div className="portal-chat"><div className="portal-chat-head"><div className="portal-chat-avatar">d</div><div><b>Dia</b><span><i/> Product guide · Ready to help</span></div><span className="portal-chat-spark">✦</span></div><div className="portal-chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`portal-message portal-message-${message.role}`} key={index}><span>{message.role === 'dia' ? 'd' : 'you'}</span><p>{message.text}</p>{message.sources && message.sources.length > 0 && <div className="portal-dia-sources"><b>Sources</b>{message.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div>}</div>)}{busy && <div className="portal-message portal-message-dia"><span>d</span><p>Let me think…</p></div>}</div><form className="portal-chat-form" onSubmit={send}><input value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask Dia about your work..." aria-label="Ask Dia a question" maxLength={500}/><button type="submit" disabled={!question.trim() || busy} aria-label="Send question">↑</button></form><div className="portal-chat-note">Dia is powered by Gemini. Research answers may include web sources; verify important claims before acting.</div></div>
      </section>
      <section className="portal-legal" id="legal">
        <div className="portal-section-heading">
          <div className="portal-eyebrow">LEGAL &amp; PRIVACY</div>
          <h2>Clear terms for using <span>IIA.</span></h2>
          <p>These pages describe the current intended operating rules for IIA. They should be reviewed before launch by someone familiar with applicable Nepali consumer, privacy, electronic-commerce and digital-service requirements.</p>
        </div>
        <div className="portal-legal-grid">
          <article id="privacy" className="portal-legal-card">
            <h3>Privacy Policy</h3>
            <p><strong>Who runs IIA.</strong> Integrated Intelligence Agent (IIA) is operated by Siddhartha Yadav in Nepal. For support, contact IIA through the official WhatsApp or Instagram links provided on this website.</p>
            <p><strong>What we collect.</strong> Depending on the product and features you use, IIA may process account information such as your name and email address, chat messages and files you choose to submit, usage and technical information needed to operate and secure the service, and payment or transaction information required to provide paid services.</p>
            <p><strong>AI and service providers.</strong> IIA uses Google Gemini for supported AI functions. Research requests may use web-grounding. Khalti is the supported IIA Pro checkout provider. Stripe checkout is disabled until its verified subscription lifecycle is implemented. Payment providers can process payment information needed to complete transactions; IIA does not ask users to send card numbers through WhatsApp or ordinary chat.</p>
            <p><strong>How long data is kept.</strong> Account information is kept while the account is active and for a limited period after deletion where needed to complete deletion, maintain security, resolve disputes, or meet legal/accounting obligations. Chat and uploaded content is kept only for the period needed for the relevant product, session, security, troubleshooting, or other stated service purpose. Payment records may need to be retained for accounting, fraud prevention, chargeback handling, or legal obligations, while payment-method processing is handled by the applicable payment provider.</p>
            <p><strong>Your choices.</strong> You can request access, correction or deletion of personal information by contacting IIA. Requests may require verification of account ownership. Some records may need to be retained where required by law or necessary to establish, exercise, or defend legal claims.</p>
            <p><strong>Security.</strong> IIA uses reasonable technical and organizational measures appropriate to the service, but no internet service can guarantee absolute security.</p>
          </article>
          <article id="terms" className="portal-legal-card">
            <h3>Terms of Use</h3>
            <p><strong>Using IIA.</strong> You may use IIA for lawful personal, educational, professional, and business purposes. You must not use the service to commit fraud, impersonate others, interfere with the service, abuse rate limits, upload malicious material, violate another person's rights, or use AI output as a substitute for qualified professional judgment where the stakes require it.</p>
            <p><strong>AI output.</strong> IIA and Dia can make mistakes. You are responsible for reviewing outputs before relying on them, especially for engineering, construction, financial, legal, medical, security, employment, safety, or other high-impact decisions.</p>
            <p><strong>Fair use.</strong> IIA features are subject to the limits shown on the current plan and to reasonable abuse-prevention controls. Limits may change as the service and infrastructure develop. Provider quotas, fair-use limits, and any separately disclosed third-party costs apply only where the relevant feature explicitly states them.</p>
            <p><strong>Subscriptions.</strong> IIA Pro pricing shown on this site is an expected launch price until checkout and plan enforcement are formally enabled. A subscription becomes active only when IIA confirms the applicable plan and payment. Cancellation stops future renewal according to the plan and checkout terms shown at purchase.</p>
            <p><strong>Service changes.</strong> IIA may add, remove, suspend, or change features, limits, service listings, and prices. Planned or Coming Soon catalogue entries are not promises that a standalone tool is already operational.</p>
            <p><strong>Governing law.</strong> These terms are intended to be governed by the applicable laws of Nepal, subject to any mandatory consumer protections or other rules that apply to a particular user or transaction.</p>
          </article>
          <article id="refund" className="portal-legal-card">
            <h3>Refund Policy</h3>
            <p><strong>Before launch.</strong> IIA Pro prices displayed before checkout are expected prices and are not an invitation to pay until checkout and plan enforcement are enabled.</p>
            <p><strong>Paid services.</strong> Where a paid service is available, the applicable refund terms shown at checkout or in the service confirmation apply. If IIA cannot deliver a paid service that has been confirmed and paid for, contact IIA promptly so the transaction can be reviewed for an appropriate refund or alternative resolution.</p>
            <p><strong>Subscription cancellation.</strong> Cancellation prevents future renewal where the subscription system supports cancellation. Cancellation does not automatically reverse a completed payment unless the applicable refund terms permit it.</p>
            <p><strong>How to request help.</strong> Send the transaction reference, account email, service or plan purchased, and a short description of the issue through the official IIA support contact. Do not send card numbers, passwords, or authentication codes.</p>
            <p><strong>Review before launch.</strong> Final refund terms should be reviewed against the actual payment provider, checkout flow, service-delivery model, and applicable Nepali consumer and digital rules before accepting payments.</p>
          </article>
        </div>
        <div className="portal-legal-contact">
          <strong>Privacy or deletion request?</strong>
          <span>Contact IIA through WhatsApp or Instagram and include the email/account identifier needed to locate your record. We will use reasonable verification before acting on a deletion request.</span>
          <div className="portal-legal-actions">
            <a className="portal-button portal-button-primary" href="https://wa.me/9779844430032?text=Hello%20IIA%2C%20I%20want%20to%20make%20a%20privacy%20or%20account%20deletion%20request." target="_blank" rel="noreferrer">Request deletion on WhatsApp ↗</a>
            <a className="portal-button portal-button-quiet" href="https://www.instagram.com/integratediaa/" target="_blank" rel="noreferrer">Contact IIA on Instagram ↗</a>
          </div>
        </div>
      </section>
      <footer className="portal-footer"><a className="portal-brand" href="/"><span className="portal-brand-mark">i</span><span><strong>IIA</strong><small>Integrated Intelligence Agent</small></span></a><p>Your workflow. Your progress. Your growth.</p><div><a href="/dia">Dia Workspace</a><a href="/shop">AI Shop</a><a href="/business">IIA Business</a><a href="/learn">IIA Learn Space</a><a href="/support">Customer Support</a></div><div className="portal-footer-legal"><a href="#privacy">Privacy Policy</a><a href="#terms">Terms of Use</a><a href="#refund">Refund Policy</a><a href="#legal">Legal &amp; Privacy</a></div><small>© {new Date().getFullYear()} Dia4AI · Operated in Nepal</small></footer>
    </main>
  );
}
