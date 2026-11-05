'use client';

import { FormEvent, useEffect, useState } from 'react';

type OfferKey = 'workflow_audit' | 'pilot_sprint' | 'business_support';

const offers: {
  key: OfferKey;
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  featured?: boolean;
  button: string;
}[] = [
  {
    key: 'workflow_audit',
    name: 'AI Workflow Audit',
    price: 'NPR quote',
    cadence: 'confirmed before payment',
    description: 'Start with one real business problem before spending on a larger build.',
    features: ['Review one repetitive workflow', 'Map the current process and bottlenecks', 'Get integration options and risk notes', 'Receive practical next steps'],
    button: 'Start with the audit',
  },
  {
    key: 'pilot_sprint',
    name: 'Business Pilot Sprint',
    price: 'NPR quote',
    cadence: 'confirmed before payment',
    description: 'Turn a promising use case into a scoped, measurable pilot plan.',
    features: ['One use case and success measures', 'Integration and data-flow plan', 'Human approval and fallback points', 'Implementation roadmap and handover'],
    featured: true,
    button: 'Plan my pilot',
  },
  {
    key: 'business_support',
    name: 'AI Business Support',
    price: 'NPR quote',
    cadence: 'confirmed before payment',
    description: 'Ongoing guidance for teams building and improving AI workflows.',
    features: ['Monthly workflow review', 'Practical implementation guidance', 'Reliability and cost review', 'Scope agreed before work starts'],
    button: 'Choose monthly support',
  },
];

const instagramUrl = 'https://www.instagram.com/integratediaa/';

export default function BusinessPage() {
  const [businessType, setBusinessType] = useState('Small or medium business');
  const [workflow, setWorkflow] = useState('Customer support and FAQs');
  const [tools, setTools] = useState('');
  const [goal, setGoal] = useState('Save staff time');
  const [integration, setIntegration] = useState('Connect to tools we already use');
  const [briefCopied, setBriefCopied] = useState(false);
  const [briefText, setBriefText] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState<OfferKey | null>(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutNotice, setCheckoutNotice] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'success') setCheckoutNotice('The payment provider returned you to IIA. This page alone does not confirm payment or activate a subscription; wait for verified confirmation from IIA.');
    if (params.get('checkout') === 'cancelled') setCheckoutNotice('Checkout was cancelled. No payment was completed through this checkout session. You can try again whenever you are ready.');
  }, []);

  const briefing = [
    'IIA Business integration enquiry',
    `Business type: ${businessType}`,
    `Workflow to improve: ${workflow}`,
    `Current tools: ${tools.trim() || 'Not specified yet'}`,
    `Main goal: ${goal}`,
    `Preferred approach: ${integration}`,
    'Please recommend a small, measurable first step, required access, data boundaries, expected costs, and how success will be checked.',
  ].join('\n');

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(briefing);
      setBriefCopied(true);
    } catch {
      setBriefCopied(false);
    }
  }

  async function startCheckout(productKey: OfferKey) {
    setCheckoutLoading(productKey);
    setCheckoutError('');
    try {
      const response = await fetch('/api/business/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productKey }),
      });
      const payload = await response.json();
      if (!response.ok || typeof payload.url !== 'string') {
        setCheckoutError(payload.message || 'Checkout could not be started. Please contact IIA.');
        return;
      }
      window.location.assign(payload.url);
    } catch {
      setCheckoutError('Could not connect to checkout. Check your connection or contact IIA.');
    } finally {
      setCheckoutLoading(null);
    }
  }

  function submitBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBriefText(briefing);
    void copyBrief();
  }

  return (
    <main className="business-page">
      <nav className="business-nav">
        <a className="business-brand" href="/">IIA <span>BUSINESS</span></a>
        <div className="business-nav-links">
          <a href="#how-it-works">How it works</a>
          <a href="/business/review">Review &amp; Rewrite</a>
          <a href="/business/inventory">Inventory</a>
          <a href="#plans">Plans</a>
          <a href={instagramUrl} target="_blank" rel="noreferrer">Talk to IIA</a>
        </div>
      </nav>

      {checkoutNotice && <div className="business-notice" role="status">{checkoutNotice}</div>}

      <section className="business-hero">
        <p className="business-eyebrow">PRACTICAL AI FOR REAL BUSINESS WORK</p>
        <h1>Make AI useful in your business — not another tool to manage.</h1>
        <p className="business-lead">IIA helps you identify a valuable workflow, connect the right AI capability to the tools you already use, and test the result against clear success measures before expanding.</p>
        <div className="business-actions">
          <a className="business-button business-button-primary" href="/business/review">Try Review &amp; Rewrite</a>
          <a className="business-button business-button-secondary" href="#integration">Plan an integration</a>
          <a className="business-button business-button-secondary" href="#plans">See transparent pricing</a>
        </div>
        <p className="business-trust-note">Start small. Keep human control. Measure before you scale.</p>
        <div className="business-proof-grid">
          <article><span>01</span><h3>Fits your workflow</h3><p>Start with a business task and your existing tools, not a generic AI demo.</p></article>
          <article><span>02</span><h3>Clear boundaries</h3><p>Agree on data access, permissions, human review, and failure handling up front.</p></article>
          <article><span>03</span><h3>Measurable value</h3><p>Define a baseline and a success measure before deciding whether to expand.</p></article>
        </div>
      </section>

      <section className="business-section" id="how-it-works">
        <div className="business-section-heading">
          <p className="business-eyebrow">A CONTROLLED PATH TO ADOPTION</p>
          <h2>From first idea to a working AI workflow</h2>
          <p>No big-bang transformation. Each step has a clear outcome and a decision to continue, adjust, or stop.</p>
        </div>
        <div className="business-steps">
          <article><span>1</span><h3>Discover</h3><p>Choose one repetitive, costly, or slow process. Define the people involved and the current baseline.</p><small>Outcome: a problem worth solving</small></article>
          <article><span>2</span><h3>Design</h3><p>Map your existing systems, available data, integration permissions, privacy limits, and human approval points.</p><small>Outcome: an agreed solution plan</small></article>
          <article><span>3</span><h3>Pilot</h3><p>Test on a limited workflow with realistic examples, failure cases, and a human fallback.</p><small>Outcome: evidence, not assumptions</small></article>
          <article><span>4</span><h3>Improve</h3><p>Review quality, time saved, cost per task, and errors before scaling or adding more integrations.</p><small>Outcome: a scale-or-stop decision</small></article>
        </div>
      </section>

      <section className="business-section business-benefits">
        <div className="business-section-heading">
          <p className="business-eyebrow">WHY IIA</p>
          <h2>Business outcomes first. AI second.</h2>
          <p>The value is not “using AI”. It is improving a specific process without losing visibility or control.</p>
        </div>
        <div className="business-benefit-grid">
          <article><h3>Reduce repetitive work</h3><p>Use AI for drafts, document extraction, knowledge search, and other tasks where outputs can be checked.</p></article>
          <article><h3>Keep your current stack</h3><p>Prioritize practical connections to your existing tools rather than forcing a complete software replacement.</p></article>
          <article><h3>Protect decision quality</h3><p>Set approval gates for sensitive, customer-facing, financial, or operational actions.</p></article>
          <article><h3>Understand the cost</h3><p>Track usage, review API and service costs, and compare results with a baseline before scaling.</p></article>
          <article><h3>Start with a small commitment</h3><p>Use a fixed-scope audit or pilot plan to validate the fit before agreeing to larger implementation work.</p></article>
          <article><h3>Know when not to use AI</h3><p>If a rule, form, or normal automation is more reliable and cheaper, the plan should say so.</p></article>
        </div>
      </section>

      <section className="business-section business-integration" id="integration">
        <div className="business-section-heading">
          <p className="business-eyebrow">YOUR FIRST INTEGRATION</p>
          <h2>Tell us what your team needs to improve</h2>
          <p>Build a short, non-sensitive briefing to start a conversation. Do not include passwords, customer records, or confidential data.</p>
        </div>
        <form className="business-form" onSubmit={submitBrief}>
          <label>Business type
            <select value={businessType} onChange={event => setBusinessType(event.target.value)}>
              <option>Small or medium business</option><option>Professional services</option><option>Construction or engineering</option><option>Retail or ecommerce</option><option>Education or training</option><option>Healthcare or other regulated work</option><option>Enterprise team</option><option>Startup</option>
            </select>
          </label>
          <label>Workflow to improve
            <select value={workflow} onChange={event => setWorkflow(event.target.value)}>
              <option>Customer support and FAQs</option><option>Document processing and reporting</option><option>Sales leads and follow-ups</option><option>Internal knowledge search</option><option>Research and market analysis</option><option>Operations and repetitive admin</option><option>Engineering or project documentation</option><option>AI assistant connected to our systems</option><option>Something else</option>
            </select>
          </label>
          <label>Tools you already use <span>(optional)</span>
            <input value={tools} onChange={event => setTools(event.target.value)} placeholder="e.g. Microsoft 365, Google Workspace, CRM, website" maxLength={180} />
          </label>
          <label>Main goal
            <select value={goal} onChange={event => setGoal(event.target.value)}>
              <option>Save staff time</option><option>Improve customer response</option><option>Reduce document handling errors</option><option>Make internal information easier to find</option><option>Increase qualified leads</option><option>Improve reporting and decisions</option><option>Control AI cost and risk</option>
            </select>
          </label>
          <label>Preferred approach
            <select value={integration} onChange={event => setIntegration(event.target.value)}>
              <option>Connect to tools we already use</option><option>Add an AI assistant to our website</option><option>Automate a document workflow</option><option>Build a private internal assistant</option><option>Help us choose — not sure yet</option>
            </select>
          </label>
          <div className="business-form-actions">
            <button className="business-button business-button-primary" type="submit">Create my integration brief</button>
            <a className="business-button business-button-secondary" href={instagramUrl} target="_blank" rel="noreferrer">Contact IIA on Instagram</a>
          </div>
          {briefCopied && <p className="business-inline-success" role="status">Brief copied. Send it to IIA on Instagram to start the discussion.</p>}
          {briefText && <label>Your integration brief<textarea className="business-brief-output" readOnly rows={7} value={briefText} onFocus={event => event.currentTarget.select()} /></label>}
          <p className="business-form-note">This form creates a local briefing only; it does not transmit your information to IIA. Copy the brief, then send it yourself.</p>
        </form>
      </section>

      <section className="business-section" id="plans">
        <div className="business-section-heading">
          <p className="business-eyebrow">STRAIGHTFORWARD STARTING PRICES</p>
          <h2>Choose the level of help you need</h2>
          <p>Prices are confirmed in NPR before payment. IIA is preparing Nepal-based merchant checkout; no online payment method is advertised as active until merchant approval and live verification are complete.</p>
        </div>
        <div className="business-pricing-grid">
          {offers.map(offer => (
            <article className={offer.featured ? 'business-plan business-plan-featured' : 'business-plan'} key={offer.key}>
              {offer.featured && <div className="business-plan-label">RECOMMENDED START</div>}
              <h3>{offer.name}</h3>
              <p className="business-plan-description">{offer.description}</p>
              <div className="business-price">{offer.price}<span> / {offer.cadence}</span></div>
              <ul>{offer.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
              <button className={offer.featured ? 'business-button business-button-primary' : 'business-button business-button-secondary'} onClick={() => void startCheckout(offer.key)} disabled={checkoutLoading !== null}>
                {checkoutLoading === offer.key ? 'Checking payment availability…' : offer.button}
              </button>
            </article>
          ))}
        </div>
        {checkoutError && <p className="business-error" role="alert">{checkoutError} <a href={instagramUrl} target="_blank" rel="noreferrer">Contact IIA</a>.</p>}
        <p className="business-payment-note">Nepal merchant checkout is not active yet. Local payment methods such as eSewa or Khalti require merchant approval, credentials, server-side transaction verification and settlement setup. Request an NPR invoice while onboarding is in progress. No subscription or service is activated by a browser redirect.</p>
      </section>

      <section className="business-faq-section">
        <div className="business-section-heading"><p className="business-eyebrow">BEFORE YOU COMMIT</p><h2>Questions businesses should ask</h2></div>
        <details><summary>Can IIA connect to our current software?</summary><p>It depends on the tools, APIs, permissions, and security requirements. The first step checks what is feasible; no connector is promised before it is assessed.</p></details>
        <details><summary>Will AI always give the right answer?</summary><p>No. A reliable deployment includes testing, monitoring, escalation, and human review where mistakes matter. IIA should measure failure cases as well as successful ones.</p></details>
        <details><summary>Are AI usage and third-party fees included?</summary><p>Not by default. AI provider usage, software subscriptions, hosting, and other third-party fees are identified separately so you can understand the full cost.</p></details>
        <details><summary>What happens after payment?</summary><p>Keep your Stripe receipt and contact IIA to confirm the scope and onboarding details. The payment does not automatically connect your business systems or grant access to third-party services.</p></details>
      </section>

      <footer className="business-footer"><a className="business-brand" href="/">IIA <span>BUSINESS</span></a><p>Useful AI. Clear scope. Measurable progress.</p><a href={instagramUrl} target="_blank" rel="noreferrer">Instagram: @integratediaa</a><div><a href="/#privacy">Privacy Policy</a><a href="/#terms">Terms of Use</a><a href="/#refund">Refund Policy</a></div></footer>
    </main>
  );
}
