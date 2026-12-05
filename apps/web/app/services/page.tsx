'use client';

import './catalogue.css';
import { useEffect, useMemo, useState } from 'react';

type Capability = {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'implemented' | 'verified' | 'planned';
  endpoint?: string;
  inputModes: string[];
  outputModes: string[];
  requiresAuthentication: boolean;
  requiresActiveEntitlement: boolean;
  humanApproval: boolean;
  agentId?: string;
  workflowId?: string;
  verificationPolicy?: string;
};

type RegistryResponse = {
  summary: { registered: number; implemented: number; verified: number; planned: number };
  capabilities: Capability[];
};

const contactBase = 'https://wa.me/9779844430032?text=';

function statusLabel(status: Capability['status']) {
  if (status === 'verified') return 'Verified';
  if (status === 'implemented') return 'Implemented · acceptance pending';
  return 'Planned';
}

export default function ServicesCataloguePage() {
  const [registry, setRegistry] = useState<RegistryResponse | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/capabilities', { signal: controller.signal, headers: { accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) throw new Error('The capability registry is temporarily unavailable.');
        return response.json() as Promise<RegistryResponse>;
      })
      .then(setRegistry)
      .catch((reason: unknown) => {
        if (reason instanceof Error && reason.name !== 'AbortError') setError(reason.message);
      });
    return () => controller.abort();
  }, []);

  const categories = useMemo(
    () => [...new Set((registry?.capabilities ?? []).map((item) => item.category))].sort(),
    [registry],
  );
  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return (registry?.capabilities ?? []).filter((item) =>
      (category === 'all' || item.category === category) &&
      (!normalized || [item.id, item.name, item.description, item.category].join(' ').toLowerCase().includes(normalized)),
    );
  }, [registry, query, category]);

  return (
    <main className="service-catalogue-page">
      <nav className="service-catalogue-nav">
        <a href="/" className="service-catalogue-brand">Integrated<span>IA</span></a>
        <a href="/">Back to IIA home</a>
      </nav>

      <header className="service-catalogue-hero">
        <p className="service-catalogue-eyebrow">THE IIA WORLD</p>
        <h1>Discover what IIA can actually do.</h1>
        <p>Explore capabilities registered by the IIA execution system. Availability is shown honestly: implemented capabilities have handlers, verified capabilities have passed their acceptance checks, and planned capabilities are not executable yet.</p>
        <div className="service-catalogue-stats">
          <div><strong>{registry?.summary.registered ?? '—'}</strong><span>registered capabilities</span></div>
          <div><strong>{registry?.summary.implemented ?? '—'}</strong><span>implemented</span></div>
          <div><strong>{registry?.summary.verified ?? '—'}</strong><span>verified</span></div>
          <div><strong>{registry?.summary.planned ?? '—'}</strong><span>planned</span></div>
        </div>
      </header>

      <section className="service-catalogue-plans" aria-labelledby="service-catalogue-plans-title">
        <div className="service-catalogue-plans-heading">
          <p className="service-catalogue-eyebrow">DIA4AI APP ACCESS</p>
          <h2 id="service-catalogue-plans-title">Start with one. Build with the collection.</h2>
          <p>Our intended access model is one free application and a ten-application collection. Applications become purchasable only after their individual workflows pass acceptance testing.</p>
        </div>
        <div className="service-catalogue-plans-grid">
          <article className="service-catalogue-plan">
            <span className="service-catalogue-plan-label">START HERE</span>
            <h3>One Free App</h3>
            <div className="service-catalogue-plan-price">$0</div>
            <p>One useful application when a verified free app is released. Availability and fair-use limits will be stated on its product page.</p>
            <small>Sign-up and app access are not being opened by this catalogue.</small>
          </article>
          <article className="service-catalogue-plan service-catalogue-plan-featured">
            <span className="service-catalogue-plan-label">PLANNED COLLECTION</span>
            <h3>Ten-App Collection</h3>
            <div className="service-catalogue-plan-price">$4.75</div>
            <p>Planned bundle pricing for ten verified applications. The current capability registry is not a promise that ten customer-ready apps are already available.</p>
            <ul>
              <li>Ten separately acceptance-tested applications before sale</li>
              <li>Published usage limits and access conditions</li>
              <li>Clear delivery, support and refund terms</li>
            </ul>
            <button type="button" disabled aria-disabled="true">Checkout not yet available</button>
            <small>No payment is taken here. Checkout remains disabled until app access, entitlements and server-side payment verification are complete.</small>
          </article>
        </div>
      </section>

      <section className="service-catalogue-content" id="service-list">
        <div className="service-catalogue-filters">
          <label className="service-catalogue-search">
            <span>Search capabilities</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, ID or description…" maxLength={120} />
          </label>
          <label className="service-catalogue-category">
            <span>Domain</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="all">All domains</option>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        </div>

        {error ? <div className="service-catalogue-notice" role="alert"><strong>Registry unavailable</strong><p>{error}</p></div> : null}
        {!registry && !error ? <p>Loading the live capability registry…</p> : null}
        {registry ? <>
          <div className="service-catalogue-results-head">
            <h2>Registered capabilities</h2>
            <span>{visible.length} of {registry.summary.registered}</span>
          </div>
          {visible.length ? <div className="service-catalogue-grid">
            {visible.map((item) => <article className="service-catalogue-card" key={item.id}>
              <div className="service-catalogue-card-meta">
                <span>{item.id}</span>
                <span className="service-catalogue-status">{statusLabel(item.status)}</span>
              </div>
              <p className="service-catalogue-card-category">{item.category}</p>
              <h3>{item.name}</h3>
              <p className="service-catalogue-description">{item.description}</p>
              <div className="service-catalogue-card-bottom">
                <div><strong>{item.requiresActiveEntitlement ? 'IIA Pro' : 'Preview access'}</strong><span>{item.status === 'planned' ? 'Not executable yet' : item.endpoint ?? 'Execution details'}</span></div>
                <button type="button" onClick={() => setExpanded(expanded === item.id ? null : item.id)} aria-expanded={expanded === item.id}>ⓘ Notes</button>
              </div>
              {expanded === item.id ? <div className="service-catalogue-notice" role="note">
                <strong>Capability notes</strong>
                <p>Purpose: {item.description}</p>
                <p>Inputs: {item.inputModes.join(', ') || 'Not specified'}</p>
                <p>Outputs: {item.outputModes.join(', ') || 'Not specified'}</p>
                <p>Availability: {statusLabel(item.status)}</p>
                <p>Authentication: {item.requiresAuthentication ? 'Required' : 'Not required'}</p>
                <p>Entitlement: {item.requiresActiveEntitlement ? 'Active IIA Pro entitlement required' : 'No paid entitlement required'}</p>
                <p>Human approval: {item.humanApproval ? 'Required' : 'Not required'}</p>
                <p>Agent: {item.agentId ?? 'Not assigned'}</p>
                <p>Workflow: {item.workflowId ?? 'Not assigned'}</p>
                <p>Verification: {item.verificationPolicy ?? 'Not defined'}</p>
                {item.endpoint ? <p>Execution endpoint: {item.endpoint}</p> : null}
              </div> : null}
            </article>)}
          </div> : <div className="service-catalogue-empty">No registered capabilities match this search.</div>}
        </> : null}
        <p className="service-catalogue-footnote">AI-generated outputs can be wrong. Engineering, financial, legal, security, and other high-impact work requires qualified human review. A registered capability is not automatically a professionally certified deliverable.</p>
      </section>
      <footer className="service-catalogue-footer">
        <div><a href="/#privacy">Privacy Policy</a><a href="/#terms">Terms of Use</a><a href="/#refund">Refund Policy</a></div>
        <a href="/">IIA</a><span>Gemini is the sole AI provider. StudyPDF remains a separate product.</span>
      </footer>
    </main>
  );
}
