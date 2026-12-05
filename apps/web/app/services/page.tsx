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
        <a href="/" className="service-catalogue-brand">Dia4AI</a>
        <a href="/">Back to Dia4AI</a>
      </nav>

      <header className="service-catalogue-hero">
        <p className="service-catalogue-eyebrow">DIA4AI AGENT DIRECTORY</p>
        <h1>Explore Our AI Agents.</h1>
        <p>Explore the specialist capabilities connected to Dia4AI. Each entry shows whether it is implemented, independently verified or planned. Dia uses Google Gemini as its sole AI model provider; a registered capability is not automatically a finished or customer-ready product.</p>
        <div className="service-catalogue-stats">
          <div><strong>{registry?.summary.registered ?? '—'}</strong><span>registered capabilities</span></div>
          <div><strong>{registry?.summary.implemented ?? '—'}</strong><span>implemented</span></div>
          <div><strong>{registry?.summary.verified ?? '—'}</strong><span>verified</span></div>
          <div><strong>{registry?.summary.planned ?? '—'}</strong><span>planned</span></div>
        </div>
      </header>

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
            <h2>Agent capabilities</h2>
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
                <div><strong>{item.requiresActiveEntitlement ? 'Dia4AI Pro' : 'Preview access'}</strong><span>{item.status === 'planned' ? 'Not executable yet' : item.endpoint ?? 'Execution details'}</span></div>
                <button type="button" onClick={() => setExpanded(expanded === item.id ? null : item.id)} aria-expanded={expanded === item.id}>ⓘ Notes</button>
              </div>
              {expanded === item.id ? <div className="service-catalogue-notice" role="note">
                <strong>Capability notes</strong>
                <p>Purpose: {item.description}</p>
                <p>Inputs: {item.inputModes.join(', ') || 'Not specified'}</p>
                <p>Outputs: {item.outputModes.join(', ') || 'Not specified'}</p>
                <p>Availability: {statusLabel(item.status)}</p>
                <p>Authentication: {item.requiresAuthentication ? 'Required' : 'Not required'}</p>
                <p>Entitlement: {item.requiresActiveEntitlement ? 'Active Dia4AI Pro entitlement required' : 'No paid entitlement required'}</p>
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
        <a href="/">Dia4AI</a><span>Gemini is the sole AI provider. Explore agents, collection products and the integrated Dia assistant from one platform.</span>
      </footer>
    </main>
  );
}
