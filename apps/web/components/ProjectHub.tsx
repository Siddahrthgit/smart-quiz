'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import WorkspaceMembers from './WorkspaceMembers';

type Workspace = { id: string; name: string; role: 'owner' | 'editor' | 'viewer'; ownerName: string };

type Project = {
  id: string;
  name: string;
  description: string;
  space: 'business' | 'learn' | 'workplace';
  updatedAt: string;
  workspaceId: string;
};

const spaces = ['business', 'learn', 'workplace'] as const;

export default function ProjectHub({ space }: { space: Project['space'] }) {
  const [token, setToken] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('');

  const loadProjects = useCallback(async (authToken: string, targetWorkspaceId: string) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/projects?space=${space}&workspaceId=${encodeURIComponent(targetWorkspaceId)}`, {
        headers: { authorization: `Bearer ${authToken}` },
        cache: 'no-store',
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not load projects.');
      setProjects(Array.isArray(payload.projects) ? payload.projects : []);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not load projects.');
    } finally {
      setLoading(false);
    }
  }, [space]);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const savedToken = window.sessionStorage.getItem('iia_token') || '';
      setToken(savedToken);
      if (!savedToken) { setLoading(false); return; }
      try {
        const response = await fetch('/api/workspaces', { headers: { authorization: `Bearer ${savedToken}` }, cache: 'no-store' });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.message || 'Could not load your workspaces.');
        const available = Array.isArray(payload.workspaces) ? payload.workspaces as Workspace[] : [];
        if (!active) return;
        setWorkspaces(available);
        let ownId = '';
        try { const account = JSON.parse(window.sessionStorage.getItem('iia_user') || 'null'); ownId = typeof account?.id === 'string' ? account.id : ''; } catch {}
        const initial = available.find(item => item.id === ownId) || available[0];
        if (initial) {
          setSelectedWorkspaceId(initial.id);
          await loadProjects(savedToken, initial.id);
        } else setLoading(false);
      } catch (failure) {
        if (active) { setError(failure instanceof Error ? failure.message : 'Could not load your workspaces.'); setLoading(false); }
      }
    };
    void initialize();
    return () => { active = false; };
  }, [loadProjects]);

  const createProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !name.trim() || saving || workspaces.find(item => item.id === selectedWorkspaceId)?.role === 'viewer') return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ space, workspaceId: selectedWorkspaceId, name: name.trim(), description: description.trim() }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.project) throw new Error(payload.message || 'Could not create project.');
      setProjects((current) => [payload.project, ...current]);
      setName('');
      setDescription('');
      setNotice('Project saved to your IIA account.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not create project.');
    } finally {
      setSaving(false);
    }
  };

  const panel: React.CSSProperties = {
    border: '1px solid rgba(168,180,255,.2)', borderRadius: 18, padding: 20,
    background: 'rgba(12,17,33,.88)', color: '#f3f6ff',
  };
  const muted: React.CSSProperties = { color: '#aeb9d8', lineHeight: 1.55 };
  const selectedRole = workspaces.find(item => item.id === selectedWorkspaceId)?.role;
  const canWrite = selectedRole === 'owner' || selectedRole === 'editor';

  return (
    <section style={{ ...panel, marginTop: 20 }} aria-labelledby={`project-hub-${space}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div>
          <p style={{ color: '#aebcff', letterSpacing: '.12em', fontSize: 11, fontWeight: 700 }}>SHARED PROJECT FOUNDATION</p>
          <h2 id={`project-hub-${space}`} style={{ margin: '4px 0' }}>Your {space} projects</h2>
          <p style={muted}>Projects are stored in your workspace and can be continued across IIA spaces. Owners can add existing IIA accounts as editors or viewers.</p>
        </div>
        <button type="button" onClick={() => token && selectedWorkspaceId && void loadProjects(token, selectedWorkspaceId)} disabled={!token || loading}
          style={{ border: '1px solid #6674aa', borderRadius: 10, padding: '9px 13px', background: 'transparent', color: '#e8edff', cursor: 'pointer' }}>
          Refresh
        </button>
      </div>
      {!token ? <p style={muted}>Sign in to create and view workspace projects. <a href="/login" style={{ color: '#c4ccff' }}>Sign in</a></p> : (
        <>
          {workspaces.length > 0 ? <label style={{ display: 'grid', gap: 6, maxWidth: 420, marginTop: 16 }}>Workspace
            <select value={selectedWorkspaceId} onChange={event => { const next = event.target.value; setSelectedWorkspaceId(next); if (token) void loadProjects(token, next); }}
              style={{ border: '1px solid #465276', borderRadius: 9, padding: 11, background: '#0a1022', color: '#fff' }}>
              {workspaces.map(item => <option key={item.id} value={item.id}>{item.name} · {item.role}</option>)}
            </select>
          </label> : null}
          <form onSubmit={createProject} style={{ display: 'grid', gap: 10, margin: '16px 0' }}>
            <label style={{ display: 'grid', gap: 6 }}>Project name
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required placeholder="e.g. Water supply design review"
                style={{ border: '1px solid #465276', borderRadius: 9, padding: 11, background: '#0a1022', color: '#fff' }} />
            </label>
            <label style={{ display: 'grid', gap: 6 }}>Description (optional)
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={2} placeholder="What are you working on?"
                style={{ border: '1px solid #465276', borderRadius: 9, padding: 11, background: '#0a1022', color: '#fff', resize: 'vertical' }} />
            </label>
            <button type="submit" disabled={saving || !name.trim() || !canWrite}
              style={{ justifySelf: 'start', border: 0, borderRadius: 10, padding: '10px 16px', background: '#6374df', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
              {saving ? 'Saving…' : 'Create project'}
            </button>
          </form>
          {selectedRole === 'viewer' ? <p style={muted}>You have viewer access. You can open shared projects, but cannot create or edit them.</p> : null}
          {notice ? <p role="status" style={{ color: '#a9e5c0' }}>{notice}</p> : null}
          {error ? <p role="alert" style={{ color: '#ffaaaa' }}>{error}</p> : null}
          {loading ? <p style={muted}>Loading projects…</p> : projects.length ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 10 }}>
              {projects.map((project) => (
                <article key={project.id} style={{ border: '1px solid rgba(168,180,255,.18)', borderRadius: 12, padding: 14, background: 'rgba(255,255,255,.025)' }}>
                  <h3 style={{ margin: '0 0 6px' }}>{project.name}</h3>
                  <p style={{ ...muted, margin: '0 0 8px' }}>{project.description || 'No description added yet.'}</p>
                  <small style={muted}>Updated {new Date(project.updatedAt).toLocaleDateString()}</small>
                  <p style={{ margin: '12px 0 0' }}><a href={`/workspace?projectId=${encodeURIComponent(project.id)}&space=${space}&workspaceId=${encodeURIComponent(project.workspaceId)}`} style={{ color: '#c4ccff', fontWeight: 700 }}>Continue with Dia →</a></p>
                </article>
              ))}
            </div>
          ) : <p style={muted}>No projects yet. Create your first project above.</p>}
          {workspaces.find(item => item.id === selectedWorkspaceId)?.role === 'owner' ? <WorkspaceMembers token={token} workspaceId={selectedWorkspaceId} /> : null}
        </>
      )}
    </section>
  );
}
