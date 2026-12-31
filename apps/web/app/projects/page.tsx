'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

type User = { id: string; name?: string; email?: string };
type Project = {
  id: string; name: string; project_type: string; discipline: string; status: string;
  revision: number; acceptance_status: string; created_at: string; updated_at: string;
  jurisdiction?: string | null; standard?: string | null;
};
type ProjectNote = { id: string; kind: string; title: string; content: string; createdAt: string; updatedAt: string };
type Job = { id: string; capability_id: string; status: string; project_id: string; created_at: string; failure_message?: string | null };

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function titleCase(value: string) {
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ProjectsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [notes, setNotes] = useState<ProjectNote[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [name, setName] = useState('');
  const [projectType, setProjectType] = useState('general');
  const [discipline, setDiscipline] = useState('');
  const [jurisdiction, setJurisdiction] = useState('');
  const [standard, setStandard] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function restore() {
      const savedToken = window.sessionStorage.getItem('iia_token') || '';
      if (!savedToken) { if (active) setAuthChecked(true); return; }
      if (active) setToken(savedToken);
      try {
        const meResponse = await fetch('/api/auth/me', { cache: 'no-store', headers: { authorization: `Bearer ${savedToken}` } });
        const meData = await meResponse.json().catch(() => ({}));
        if (!meResponse.ok || !meData.user?.id) throw new Error('Session expired');
        const account = { id: meData.user.id, name: meData.user.name || '', email: meData.user.email || '' };
        const [projectResponse, jobResponse] = await Promise.all([
          fetch(`/api/projects?workspaceId=${encodeURIComponent(account.id)}`, { cache: 'no-store', headers: { authorization: `Bearer ${savedToken}` } }),
          fetch(`/api/projects/jobs/list?workspaceId=${encodeURIComponent(account.id)}`, { cache: 'no-store', headers: { authorization: `Bearer ${savedToken}` } }),
        ]);
        const projectData = await projectResponse.json().catch(() => []);
        const jobData = await jobResponse.json().catch(() => []);
        if (!projectResponse.ok) throw new Error(projectData.message || 'Could not load your projects.');
        if (active) {
          setUser(account);
          const list = Array.isArray(projectData) ? projectData as Project[] : [];
          setProjects(list);
          setSelected(list[0] || null);
          setJobs(Array.isArray(jobData) ? jobData as Job[] : []);
        }
      } catch (failure) {
        window.sessionStorage.removeItem('iia_token');
        window.sessionStorage.removeItem('iia_user');
        if (active) { setToken(''); setError(failure instanceof Error ? failure.message : 'Could not open your projects.'); }
      } finally { if (active) setAuthChecked(true); }
    }
    void restore();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selected || !token) { setNotes([]); return; }
    let active = true;
    fetch(`/api/projects/${encodeURIComponent(selected.id)}/context`, { cache: 'no-store', headers: { authorization: `Bearer ${token}` } })
      .then(async (response) => {
        const data = await response.json().catch(() => []);
        if (!response.ok) throw new Error(data.message || 'Could not load project notes.');
        if (active) setNotes(Array.isArray(data) ? data as ProjectNote[] : []);
      })
      .catch((failure) => { if (active) setError(failure instanceof Error ? failure.message : 'Could not load project notes.'); });
    return () => { active = false; };
  }, [selected?.id, token]);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !token || !name.trim() || !discipline.trim() || loading) return;
    setLoading(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ workspaceId: user.id, name: name.trim(), projectType, discipline: discipline.trim(), jurisdiction: jurisdiction.trim() || undefined, standard: standard.trim() || undefined }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.id !== 'string') throw new Error(data.message || 'Project could not be created.');
      const project = data as Project;
      setProjects((items) => [project, ...items.filter((item) => item.id !== project.id)]);
      setSelected(project); setNotes([]);
      setName(''); setDiscipline(''); setJurisdiction(''); setStandard('');
      setNotice('Project created. Add notes, requirements or decisions to keep its working context together.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Project creation failed.');
    } finally { setLoading(false); }
  }

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !token || !noteTitle.trim() || !noteContent.trim() || savingNote) return;
    setSavingNote(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(selected.id)}/context`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ kind: 'note', title: noteTitle.trim(), content: noteContent.trim() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.id !== 'string') throw new Error(data.message || 'Could not save this note.');
      setNotes((items) => [data as ProjectNote, ...items]);
      setNoteTitle(''); setNoteContent('');
      setNotice('Project note saved.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save this note.');
    } finally { setSavingNote(false); }
  }

  function signOut() {
    window.sessionStorage.removeItem('iia_token');
    window.sessionStorage.removeItem('iia_user');
    window.location.assign('/');
  }

  if (!authChecked) return <main className="projects-loading">Opening your projects…</main>;
  if (!user) return (
    <main className="projects-gate">
      <section className="projects-gate-card">
        <Link href="/" className="projects-brand"><span>D</span><b>Dia4AI</b></Link>
        <p className="projects-eyebrow">YOUR WORK, ORGANIZED</p>
        <h1>Sign in to manage projects.</h1>
        <p>Create project spaces, keep notes and decisions together, and review your saved work.</p>
        <Link href="/login" className="projects-primary">Sign in or create account ↗</Link>
        <Link href="/app" className="projects-back">Back to your workspace</Link>
      </section>
    </main>
  );

  const activeCount = projects.filter((project) => project.status === 'active').length;
  const displayName = user.name?.trim() || user.email?.split('@')[0] || 'there';

  return (
    <main className="projects-page">
      <header className="projects-topbar">
        <Link href="/app" className="projects-brand"><span>D</span><b>Dia4AI</b></Link>
        <nav><Link href="/app">Workspace</Link><Link href="/shop">Collection</Link><Link href="/build">Build with Dia</Link><Link href="/dia">Ask Dia</Link></nav>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
      <div className="projects-container">
        <div className="projects-heading"><div><p className="projects-eyebrow">YOUR WORKSPACE</p><h1>My Projects</h1><p>Keep each goal, its working notes and project history in one place.</p></div><span className="projects-user">{displayName}</span></div>

        {error ? <p className="projects-alert" role="alert">{error}</p> : null}
        {notice ? <p className="projects-notice" role="status">{notice}</p> : null}

        <section className="projects-stats">
          <div><b>{projects.length}</b><span>Total projects</span></div>
          <div><b>{activeCount}</b><span>Active projects</span></div>
          <div><b>{jobs.length}</b><span>Recorded jobs</span></div>
          <div><b>{projects.filter((project) => project.status === 'draft').length}</b><span>Draft projects</span></div>
        </section>

        <div className="projects-layout">
          <section className="projects-create-card">
            <p className="projects-eyebrow">START SOMETHING</p><h2>Create a project</h2><p className="projects-muted">Give your work a clear identity. You can add requirements, notes and decisions after creation.</p>
            <form onSubmit={createProject}>
              <label htmlFor="project-name">Project name</label>
              <input id="project-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required placeholder="e.g. Solar plant QA/QC package"/>
              <label htmlFor="project-type">Project area</label>
              <select id="project-type" value={projectType} onChange={(event) => setProjectType(event.target.value)}>
                <option value="general">General</option><option value="engineering">Engineering</option><option value="education">Education</option><option value="business">Business</option><option value="research">Research</option><option value="software">Software & digital</option><option value="creative">Creative work</option>
              </select>
              <label htmlFor="project-discipline">Discipline or subject</label>
              <input id="project-discipline" value={discipline} onChange={(event) => setDiscipline(event.target.value)} maxLength={120} required placeholder="e.g. Civil engineering"/>
              <div className="projects-form-pair"><div><label htmlFor="project-jurisdiction">Location <small>Optional</small></label><input id="project-jurisdiction" value={jurisdiction} onChange={(event) => setJurisdiction(event.target.value)} maxLength={120} placeholder="Country / region"/></div><div><label htmlFor="project-standard">Standard <small>Optional</small></label><input id="project-standard" value={standard} onChange={(event) => setStandard(event.target.value)} maxLength={120} placeholder="e.g. ISO / local code"/></div></div>
              <button type="submit" disabled={loading || !name.trim() || !discipline.trim()}>{loading ? 'Creating…' : 'Create project ↗'}</button>
            </form>
          </section>

          <section className="projects-list-card">
            <div className="projects-list-heading"><div><p className="projects-eyebrow">YOUR PROJECTS</p><h2>Work in progress</h2></div><span>{projects.length} saved</span></div>
            {projects.length ? <div className="projects-list">{projects.map((project) => <button type="button" key={project.id} onClick={() => setSelected(project)} className={selected?.id === project.id ? 'project-row selected' : 'project-row'}><span className="project-row-icon">◇</span><span className="project-row-copy"><b>{project.name}</b><small>{titleCase(project.project_type)} · {project.discipline}</small><small>Updated {formatDate(project.updated_at)}</small></span><span className={`project-status project-status-${project.status}`}>{titleCase(project.status)}</span></button>)}</div> : <div className="projects-empty"><span>◇</span><b>No projects yet</b><p>Create your first project to keep related notes and decisions together.</p></div>}
          </section>
        </div>

        {selected ? <section className="project-detail">
          <div className="project-detail-heading"><div><p className="projects-eyebrow">PROJECT DETAILS</p><h2>{selected.name}</h2><p>{titleCase(selected.project_type)} · {selected.discipline}{selected.jurisdiction ? ` · ${selected.jurisdiction}` : ''}</p></div><div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><span className={`project-status project-status-${selected.status}`}>{titleCase(selected.status)}</span><Link href={`/build?project=${encodeURIComponent(selected.id)}`} style={{ display: 'inline-block', padding: '9px 12px', borderRadius: 8, background: '#2056ff', color: '#fff', textDecoration: 'none', fontSize: 10, fontWeight: 800 }}>Open Build Studio ↗</Link></div></div>
          <div className="project-detail-meta"><span>Revision {selected.revision}</span><span>Created {formatDate(selected.created_at)}</span><span>Acceptance: {titleCase(selected.acceptance_status)}</span>{selected.standard ? <span>Standard: {selected.standard}</span> : null}</div>
          <div className="project-detail-grid">
            <div className="project-notes">
              <h3>Notes & decisions</h3>
              {notes.length ? notes.map((note) => <article key={note.id}><span>{titleCase(note.kind)}</span><b>{note.title}</b><p>{note.content}</p><small>Updated {formatDate(note.updatedAt)}</small></article>) : <p className="projects-muted">No notes have been added to this project yet.</p>}
            </div>
            <form className="project-note-form" onSubmit={saveNote}>
              <h3>Add project context</h3><p className="projects-muted">Save requirements, decisions, instructions or meeting notes for this project.</p>
              <label htmlFor="note-title">Note title</label><input id="note-title" value={noteTitle} onChange={(event) => setNoteTitle(event.target.value)} maxLength={200} required placeholder="e.g. Client requirements"/>
              <label htmlFor="note-content">Details</label><textarea id="note-content" value={noteContent} onChange={(event) => setNoteContent(event.target.value)} maxLength={20000} rows={5} required placeholder="Record the information you want to keep with this project…"/>
              <button type="submit" disabled={savingNote || !noteTitle.trim() || !noteContent.trim()}>{savingNote ? 'Saving…' : 'Save note ↗'}</button>
            </form>
          </div>
          <p className="projects-boundary">Project notes are saved in the project record. Automatic injection of this context into every Dia task is a separate integration step and is not claimed as active here.</p>
        </section> : null}

        <section className="projects-activity">
          <div><p className="projects-eyebrow">EXECUTION HISTORY</p><h2>Recent jobs</h2><p className="projects-muted">Status from the existing job system.</p></div>
          {jobs.length ? <div className="projects-jobs">{jobs.slice(0,6).map((job) => <article key={job.id}><div><b>{titleCase(job.capability_id)}</b><small>{formatDate(job.created_at)}</small></div><span className={`project-status project-status-${job.status}`}>{titleCase(job.status)}</span></article>)}</div> : <p className="projects-muted">No project jobs have been recorded yet.</p>}
        </section>
      </div>
      <style jsx global>{`
        *{box-sizing:border-box}body{margin:0;background:#f4f6fb;color:#14203b;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
        .projects-page{min-height:100vh;background:#f4f6fb;color:#14203b}.projects-topbar{height:72px;padding:0 max(20px,calc((100vw - 1180px)/2));display:flex;align-items:center;gap:25px;background:#fff;border-bottom:1px solid #e3e8f1}.projects-brand{display:flex;align-items:center;gap:9px;text-decoration:none;color:#14203b;font-size:15px;letter-spacing:-.04em}.projects-brand>span{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#2056ff,#7b2cf5);color:#fff;font:700 22px Georgia,serif}.projects-topbar nav{display:flex;gap:20px;flex:1}.projects-topbar nav a{font-size:10px;color:#63708a;text-decoration:none}.projects-topbar>button{border:1px solid #dfe5f0;background:#fff;border-radius:8px;padding:8px 11px;color:#52617e;font-size:10px;cursor:pointer}
        .projects-container{max-width:1180px;margin:0 auto;padding:34px 22px 55px}.projects-heading{display:flex;align-items:end;justify-content:space-between;gap:15px;margin-bottom:23px}.projects-eyebrow{font-size:9px;font-weight:850;letter-spacing:.16em;color:#7b8aa7;margin:0}.projects-heading h1{font:500 34px Georgia,serif;letter-spacing:-.04em;margin:8px 0 6px}.projects-heading>div>p:last-child{font-size:11px;color:#75819a;margin:0}.projects-user{padding:8px 11px;border-radius:99px;background:#e8edfb;color:#36559d;font-size:10px;font-weight:700}
        .projects-alert,.projects-notice{padding:11px 13px;border-radius:9px;font-size:11px;margin:0 0 14px}.projects-alert{background:#fff0ee;color:#a12c22;border:1px solid #f1d1cd}.projects-notice{background:#e9f7ef;color:#176b46;border:1px solid #c9ead7}.projects-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:16px}.projects-stats>div{padding:15px;border:1px solid #e2e7f0;border-radius:12px;background:#fff;display:grid;gap:4px}.projects-stats b{font-size:22px}.projects-stats span{font-size:9px;color:#7c889e}
        .projects-layout{display:grid;grid-template-columns:.82fr 1.18fr;gap:13px;align-items:start}.projects-create-card,.projects-list-card,.project-detail,.projects-activity{padding:19px;border:1px solid #e2e7f0;border-radius:14px;background:#fff}.projects-create-card h2,.projects-list-card h2,.project-detail h2,.projects-activity h2{font:500 21px Georgia,serif;margin:7px 0}.projects-muted{font-size:10px;line-height:1.65;color:#7a869b;margin:0 0 15px}.projects-create-card form,.project-note-form{display:grid;gap:8px}.projects-create-card label,.project-note-form label{font-size:10px;font-weight:750;color:#52617e;margin-top:5px}.projects-create-card input,.projects-create-card select,.project-note-form input,.project-note-form textarea{width:100%;border:1px solid #dfe5ef;border-radius:8px;background:#fbfcff;color:#14203b;padding:10px;font:11px/1.5 inherit;outline:none}.projects-create-card input:focus,.projects-create-card select:focus,.project-note-form input:focus,.project-note-form textarea:focus{border-color:#6c8df5}.projects-create-card button,.project-note-form button{margin-top:8px;border:0;border-radius:8px;background:#2056ff;color:#fff;padding:11px 13px;font-size:10px;font-weight:800;cursor:pointer}.projects-create-card button:disabled,.project-note-form button:disabled{opacity:.45;cursor:not-allowed}.projects-form-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}.projects-form-pair small{font-size:8px;font-weight:400;color:#8792a5}
        .projects-list-heading{display:flex;align-items:end;justify-content:space-between;gap:10px;margin-bottom:12px}.projects-list-heading>span{font-size:9px;color:#78859b}.projects-list{display:grid;gap:7px}.project-row{width:100%;display:flex;align-items:center;gap:10px;text-align:left;padding:11px;border:1px solid #e7ebf2;border-radius:10px;background:#fff;color:#14203b;cursor:pointer}.project-row.selected{border-color:#a9bcfa;background:#f6f8ff}.project-row-icon{width:34px;height:34px;flex:0 0 34px;display:grid;place-items:center;border-radius:10px;background:#edf2ff;color:#315fd2;font-size:18px}.project-row-copy{min-width:0;flex:1;display:grid;gap:4px}.project-row-copy b{font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.project-row-copy small{font-size:8px;color:#7b879d}.project-status{flex:0 0 auto;padding:5px 7px;border-radius:99px;background:#edf0f5;color:#62708a;font-size:8px;font-weight:800}.project-status-active,.project-status-completed{background:#e6f6ed;color:#19724c}.project-status-draft,.project-status-queued{background:#edf2ff;color:#355cb7}.project-status-review,.project-status-running{background:#fff4dc;color:#936300}.project-status-failed,.project-status-cancelled{background:#fff0ee;color:#a12c22}.projects-empty{min-height:170px;display:grid;place-content:center;justify-items:center;text-align:center;color:#8490a4}.projects-empty>span{font-size:24px;color:#8ba4e9}.projects-empty b{font-size:11px;color:#4b5871;margin-top:8px}.projects-empty p{max-width:240px;font-size:9px;line-height:1.6}
        .project-detail{margin-top:14px}.project-detail-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}.project-detail-heading h2{font-size:24px}.project-detail-heading p:not(.projects-eyebrow){font-size:10px;color:#75819a;margin:0}.project-detail-meta{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0;padding:11px;border-radius:9px;background:#f5f7fc}.project-detail-meta span{font-size:8px;color:#6d7b95}.project-detail-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:13px}.project-notes h3,.project-note-form h3{font-size:12px;margin:0 0 10px}.project-notes article{padding:12px;border:1px solid #e8ecf3;border-radius:9px;margin-bottom:8px}.project-notes article>span{display:block;font-size:8px;color:#7d8aa3;text-transform:uppercase;letter-spacing:.08em;margin-bottom:5px}.project-notes article>b{font-size:10px}.project-notes article p{font-size:10px;line-height:1.65;color:#596781;white-space:pre-wrap;margin:7px 0}.project-notes article small{font-size:8px;color:#8792a5}.project-note-form{padding:14px;border-radius:10px;background:#f8faff;border:1px solid #e5ebf7}.project-note-form textarea{resize:vertical}.projects-boundary{margin:13px 0 0;padding:11px;border-left:2px solid #8aa6f7;background:#f5f7fc;color:#72809a;font-size:9px;line-height:1.6}
        .projects-activity{margin-top:14px;display:flex;align-items:flex-start;justify-content:space-between;gap:20px}.projects-jobs{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.projects-jobs article{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px;border:1px solid #e7ebf2;border-radius:9px}.projects-jobs article>div{display:grid;gap:4px;min-width:0}.projects-jobs b{font-size:9px;overflow:hidden;text-overflow:ellipsis}.projects-jobs small{font-size:8px;color:#7d8aa1}
        .projects-loading,.projects-gate{min-height:100vh;display:grid;place-items:center;padding:24px;background:#f4f6fb;color:#14203b}.projects-gate-card{width:min(420px,100%);padding:30px;border:1px solid #e2e7f0;border-radius:16px;background:#fff}.projects-gate-card .projects-brand{margin-bottom:28px}.projects-gate-card h1{font:500 29px Georgia,serif;margin:10px 0}.projects-gate-card>p:not(.projects-eyebrow){font-size:11px;line-height:1.7;color:#75819a;margin-bottom:20px}.projects-primary{display:inline-flex;padding:11px 14px;border-radius:8px;background:#2056ff;color:#fff;text-decoration:none;font-size:10px;font-weight:800}.projects-back{display:block;margin-top:16px;color:#63708a;text-decoration:none;font-size:10px}
        @media(max-width:850px){.projects-layout{grid-template-columns:1fr}.project-detail-grid{grid-template-columns:1fr}}
        @media(max-width:650px){.projects-topbar{padding:12px 14px;height:auto;flex-wrap:wrap;gap:13px}.projects-topbar nav{order:3;width:100%;overflow-x:auto;gap:16px}.projects-container{padding:25px 13px 40px}.projects-heading{align-items:flex-start;flex-direction:column}.projects-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.project-detail-grid{grid-template-columns:1fr}.projects-activity{display:block}.projects-jobs{grid-template-columns:1fr}.projects-form-pair{grid-template-columns:1fr}.project-row{flex-wrap:wrap}.project-status{margin-left:auto}}
      `}</style>
    </main>
  );
}
