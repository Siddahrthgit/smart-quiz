'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';

type PlanResponse = { plan?: string; message?: string; capabilityMatches?: { id: string; name: string; status: 'implemented' | 'verified' | 'planned'; category: string; score: number; reason: string }[] };

const fields = ['Business', 'Engineering & construction', 'Education & learning', 'Research & writing', 'Digital development', 'Creative work', 'Other'];

export default function BuildWithDiaPage() {
  const [goal, setGoal] = useState('');
  const [field, setField] = useState('Engineering & construction');
  const [details, setDetails] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [savedProjectId, setSavedProjectId] = useState('');
  const [saveNotice, setSaveNotice] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorProjectId, setEditorProjectId] = useState('');
  const [editorFile, setEditorFile] = useState('index.html');
  const [newFileName, setNewFileName] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [editorRecords, setEditorRecords] = useState<Record<string, string>>({});
  const [editorHistory, setEditorHistory] = useState<Record<string, Array<{ id: string; content: string; createdAt: string }>>>({});
  const [showFileHistory, setShowFileHistory] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState('');
  const [editorFiles, setEditorFiles] = useState<Record<string, string>>({});
  const [editorSaving, setEditorSaving] = useState(false);
  const [editorNotice, setEditorNotice] = useState('');
  const [previewStatus, setPreviewStatus] = useState('Preview has not been run yet.');
  const [developerInstruction, setDeveloperInstruction] = useState('');
  const [developerBusy, setDeveloperBusy] = useState(false);
  const [capabilityMatches, setCapabilityMatches] = useState<NonNullable<PlanResponse['capabilityMatches']>>([]);

  useEffect(() => {
    function handlePreviewMessage(event: MessageEvent) {
      const frame = document.getElementById('dia-project-preview') as HTMLIFrameElement | null;
      if (!frame?.contentWindow || event.source !== frame.contentWindow) return;
      const data = event.data;
      if (!data || data.channel !== 'dia4ai-preview') return;
      if (data.type === 'ready') {
        setPreviewStatus('Preview loaded successfully. No runtime errors have been reported.');
        return;
      }
      if (data.type === 'error' && typeof data.message === 'string') {
        setPreviewStatus(`Preview error: ${data.message.slice(0, 500)}`);
      }
    }
    window.addEventListener('message', handlePreviewMessage);
    return () => window.removeEventListener('message', handlePreviewMessage);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initial = params.get('goal');
    if (initial) setGoal(initial);
    const projectId = params.get('project');
    if (projectId) {
      setEditorProjectId(projectId);
      setSavedProjectId(projectId);
      void loadProjectFiles(projectId);
    }
  }, []);

  const starterFiles: Record<string, string> = {
    'index.html': '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <title>My Dia4AI Project</title>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <main class="hero">\n    <p class="eyebrow">BUILT WITH DIA4AI</p>\n    <h1>Your idea starts here.</h1>\n    <p>Edit this starter page to begin building.</p>\n    <button id="test-button">Test interaction</button>\n    <p id="message"></p>\n  </main>\n  </body>\n</html>',
    'style.css': '*{box-sizing:border-box}\nbody{margin:0;font-family:Arial,sans-serif;background:#f3f6fb;color:#17233b}\n.hero{max-width:760px;margin:12vh auto;padding:40px}\n.eyebrow{color:#376ed0;font-size:12px;letter-spacing:2px;font-weight:bold}\nh1{font-size:clamp(32px,6vw,56px);margin:12px 0}\np{line-height:1.6;color:#52627b}\nbutton{background:#315fd0;color:white;border:0;border-radius:8px;padding:12px 17px;cursor:pointer}',
    'script.js': "document.getElementById('test-button')?.addEventListener('click', () => {\n  const message = document.getElementById('message');\n  if (message) message.textContent = 'Your JavaScript is running!';\n});",
    'README.md': '# My Dia4AI Project\n\nDescribe the purpose, setup steps and next tasks for this project here.'
  };

  async function loadProjectFiles(projectId: string) {
    const token = window.sessionStorage.getItem('iia_token') || '';
    if (!token) { setEditorNotice('Sign in to open this project workspace.'); return; }
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/context`, { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
      const records = await response.json().catch(() => []);
      if (!response.ok || !Array.isArray(records)) throw new Error(records.message || 'Could not load project files.');
      const contents: Record<string, string> = { ...starterFiles };
      const ids: Record<string, string> = {};
      const history: Record<string, Array<{ id: string; content: string; createdAt: string }>> = {};
      for (const record of records) {
        if (record?.kind === 'instruction' && typeof record?.title === 'string' && record.title.startsWith('Source file: ') && typeof record.content === 'string') {
          const fileName = record.title.slice('Source file: '.length);
          if (!/^(?:[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}\/)*[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}\.(html|css|js|json|md|txt)$/.test(fileName)) continue;
          if (!history[fileName]) history[fileName] = [];
          history[fileName].push({ id: record.id, content: record.content, createdAt: typeof record.createdAt === 'string' ? record.createdAt : '' });
          if (!Object.prototype.hasOwnProperty.call(ids, fileName)) { contents[fileName] = record.content; ids[fileName] = record.id; }
        }
      }
      setEditorHistory(history);
      setShowFileHistory(false);
      setEditorRecords(ids);
      setEditorFiles(contents);
      setEditorContent(contents[editorFile] ?? contents['index.html']);
      setEditorProjectId(projectId);
      setEditorOpen(true);
      setEditorNotice('Project files loaded from your saved project.');
    } catch (failure) {
      setEditorNotice(failure instanceof Error ? failure.message : 'Could not load project files.');
    }
  }

  function addProjectFile() {
    const fileName = newFileName.trim();
    if (!/^(?:[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}\/)*[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}\.(html|css|js|json|md|txt)$/.test(fileName)) {
      setEditorNotice('Use a relative path such as pages/about.html or src/components/card.js. Only simple folder and file names are allowed.');
      return;
    }
    if (Object.prototype.hasOwnProperty.call(editorFiles, fileName)) {
      setEditorNotice('A file with that name already exists.');
      return;
    }
    setEditorFiles((items) => ({ ...items, [fileName]: '' }));
    setEditorFile(fileName);
    setEditorContent('');
    setNewFileName('');
    setEditorNotice('New file created in this workspace. Choose Save file to store it in your project.');
  }

  async function saveEditorFile() {
    if (!editorProjectId || editorSaving) return;
    if (!editorContent.trim()) { setEditorNotice('Add some content before saving a version. Empty files are not supported yet.'); return; }
    if (editorContent.length > 18000) { setEditorNotice('Keep each project file under 18,000 characters.'); return; }
    const token = window.sessionStorage.getItem('iia_token') || '';
    if (!token) { setEditorNotice('Sign in before saving project files.'); return; }
    setEditorSaving(true); setEditorNotice('');
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(editorProjectId)}/context`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: `Source file: ${editorFile}`, content: editorContent, kind: 'instruction' }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.id !== 'string') throw new Error(data.message || 'Could not save this file version.');
      const version = { id: data.id, content: editorContent, createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString() };
      setEditorRecords((items) => ({ ...items, [editorFile]: data.id }));
      setEditorHistory((items) => ({ ...items, [editorFile]: [version, ...(items[editorFile] || [])] }));
      setEditorFiles((items) => ({ ...items, [editorFile]: editorContent }));
      setEditorNotice(`${editorFile} saved as a new version. Previous versions are preserved.`);
    } catch (failure) {
      setEditorNotice(failure instanceof Error ? failure.message : 'Could not save this file version.');
    } finally { setEditorSaving(false); }
  }

  function downloadCurrentFile() {
    const blob = new Blob([editorContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = editorFile.split('/').pop() || 'project-file.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice(`Downloaded ${editorFile}.`);
  }

  function downloadProjectBundle() {
    const files = { ...editorFiles, [editorFile]: editorContent };
    const entries = Object.entries(files).map(([path, content]) => ({
      path,
      name: new TextEncoder().encode(path),
      data: new TextEncoder().encode(content),
    }));
    const totalBytes = entries.reduce((total, entry) => total + entry.name.length + entry.data.length, 0);
    if (entries.length > 65535 || totalBytes > 5 * 1024 * 1024) {
      setDownloadNotice('This project is too large for the current ZIP exporter (maximum 5 MB and 65,535 files).');
      return;
    }
    const crc32 = (bytes: Uint8Array) => {
      let crc = 0xffffffff;
      for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
      return (crc ^ 0xffffffff) >>> 0;
    };
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    const dosDate = ((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const localParts: BlobPart[] = [];
    const centralParts: BlobPart[] = [];
    let localOffset = 0;
    for (const entry of entries) {
      const checksum = crc32(entry.data);
      const local = new Uint8Array(30 + entry.name.length);
      const localView = new DataView(local.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, dosTime, true);
      localView.setUint16(12, dosDate, true);
      localView.setUint32(14, checksum, true);
      localView.setUint32(18, entry.data.length, true);
      localView.setUint32(22, entry.data.length, true);
      localView.setUint16(26, entry.name.length, true);
      localView.setUint16(28, 0, true);
      local.set(entry.name, 30);
      localParts.push(local, entry.data);
      const central = new Uint8Array(46 + entry.name.length);
      const centralView = new DataView(central.buffer);
      centralView.setUint32(0, 0x02014b50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, dosTime, true);
      centralView.setUint16(14, dosDate, true);
      centralView.setUint32(16, checksum, true);
      centralView.setUint32(20, entry.data.length, true);
      centralView.setUint32(24, entry.data.length, true);
      centralView.setUint16(28, entry.name.length, true);
      centralView.setUint16(30, 0, true);
      centralView.setUint16(32, 0, true);
      centralView.setUint16(34, 0, true);
      centralView.setUint16(36, 0, true);
      centralView.setUint32(38, 0, true);
      centralView.setUint32(42, localOffset, true);
      central.set(entry.name, 46);
      centralParts.push(central);
      localOffset += local.length + entry.data.length;
    }
    const centralSize = centralParts.reduce((size, part) => size + (part as Uint8Array).length, 0);
    const endRecord = new Uint8Array(22);
    const endView = new DataView(endRecord.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(4, 0, true);
    endView.setUint16(6, 0, true);
    endView.setUint16(8, entries.length, true);
    endView.setUint16(10, entries.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, localOffset, true);
    endView.setUint16(20, 0, true);
    const blob = new Blob([...localParts, ...centralParts, endRecord], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'dia4ai-project.zip';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice('Exported ' + entries.length + ' project files as a ZIP archive with folder paths preserved.');
  }

  function restoreFileVersion(version: { id: string; content: string; createdAt: string }) {
    setEditorContent(version.content);
    setEditorFiles((items) => ({ ...items, [editorFile]: version.content }));
    setShowFileHistory(false);
    setEditorNotice('Older version loaded into the editor. Choose Save file to preserve it as a new version; history will not be overwritten.');
  }

  function openProjectEditor() {
    if (!savedProjectId) return;
    setEditorProjectId(savedProjectId);
    void loadProjectFiles(savedProjectId);
  }

  async function generateCodeDraft() {
    if (!editorProjectId || !developerInstruction.trim() || developerBusy) return;
    if (!['index.html', 'style.css', 'script.js'].includes(editorFile)) { setEditorNotice('Dia Developer currently drafts HTML, CSS and JavaScript files only.'); return; }
    const token = window.sessionStorage.getItem('iia_token') || '';
    if (!token) { setEditorNotice('Sign in before asking Dia Developer to change code.'); return; }
    setDeveloperBusy(true);
    setEditorNotice('');
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(editorProjectId)}/develop`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ fileName: editorFile, instruction: developerInstruction.trim(), currentContent: editorContent }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.draftContent !== 'string' || !data.draftContent.trim()) {
        throw new Error(data.message || 'Dia Developer could not prepare a code draft.');
      }
      setEditorContent(data.draftContent);
      setEditorFiles((items) => ({ ...items, [editorFile]: data.draftContent }));
      setEditorNotice('AI draft ready in the editor. Review it, then choose Save file. It has not been run or deployed.');
      setDeveloperInstruction('');
    } catch (failure) {
      setEditorNotice(failure instanceof Error ? failure.message : 'Dia Developer could not prepare a code draft.');
    } finally {
      setDeveloperBusy(false);
    }
  }

  function runProjectPreview() {
    const files = { ...editorFiles, [editorFile]: editorContent };
    const rootHtml = files['index.html'] || starterFiles['index.html'];
    const pathFor = (fromFile: string, requested: string) => {
      const raw = requested.trim();
      if (!raw || raw.startsWith('#') || raw.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(raw)) return null;
      let decoded = raw;
      try { decoded = decodeURIComponent(raw); } catch { return null; }
      const clean = decoded.split(/[?#]/, 1)[0].replace(/\\/g, '/');
      if (!clean || clean.startsWith('/')) return null;
      const parts = fromFile.split('/').slice(0, -1);
      for (const part of clean.split('/')) {
        if (!part || part === '.') continue;
        if (part === '..') { if (!parts.length) return null; parts.pop(); }
        else parts.push(part);
      }
      return parts.join('/');
    };
    const cssSeen = new Set<string>();
    let rootCssLinked = false;
    const inlineCss = (css: string, fromFile: string, depth = 0): string => {
      if (depth > 8) return '';
      return css.replace(/@import\s+(?:url\(\s*)?(['"])([^'"]+)\1\s*\)?\s*([^;]*);/gi, (whole, _quote, requested) => {
        const path = pathFor(fromFile, requested);
        if (!path || cssSeen.has(path) || typeof files[path] !== 'string') return '';
        cssSeen.add(path);
        return inlineCss(files[path], path, depth + 1);
      });
    };
    let html = rootHtml.replace(/<base\b[^>]*>/gi, '');
    html = html.replace(/<link\b([^>]*?)href\s*=\s*(['"])(.*?)\2([^>]*)>/gi, (whole, before, quote, href, after) => {
      const rel = before + ' ' + after;
      if (!/\bstylesheet\b/i.test(rel)) return whole;
      const path = pathFor('index.html', href);
      if (!path || typeof files[path] !== 'string' || !path.endsWith('.css')) return '';
      cssSeen.add(path);
      if (path === 'style.css') rootCssLinked = true;
      return '<style data-dia-source="' + path.replace(/["&<>]/g, '') + '">' + inlineCss(files[path], path) + '</style>';
    });
    html = html.replace(/<script\b([^>]*?)src\s*=\s*(['"])(.*?)\2([^>]*)>\s*<\/script\s*>/gi, (whole, before, quote, requested, after) => {
      const path = pathFor('index.html', requested);
      if (!path || typeof files[path] !== 'string' || !path.endsWith('.js')) return '';
      const safeCode = files[path].replace(/<\/script/gi, '<\\/script');
      return '<script data-dia-source="' + path.replace(/["&<>]/g, '') + '">' + safeCode + '</script>';
    });
    const previewPolicy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">';
    const rootCss = files['style.css'] || starterFiles['style.css'];
    const rootJs = files['script.js'] || starterFiles['script.js'];
    const injectedCss = '<style data-dia-root-style>' + rootCss.replace(/<\/style/gi, '<\\/style') + '</style>';
    const safeRootJs = rootJs.replace(/<\/script/gi, '<\\/script');
    const previewErrorBootstrap = '<script>(() => { window.__diaPreviewHasError = false; const report = (error) => { window.__diaPreviewHasError = true; parent.postMessage({ channel: "dia4ai-preview", type: "error", message: String(error?.message || error).slice(0, 500) }, "*"); }; window.addEventListener("error", (event) => report(event.error || event.message)); window.addEventListener("unhandledrejection", (event) => report(event.reason)); })();</script>';
    const previewScript = '<script>(() => { try { ' + safeRootJs + '\n if (!window.__diaPreviewHasError) parent.postMessage({ channel: "dia4ai-preview", type: "ready" }, "*"); } catch (error) { window.__diaPreviewHasError = true; parent.postMessage({ channel: "dia4ai-preview", type: "error", message: String(error?.message || error).slice(0, 500) }, "*"); } })();</script>';
    if (/<\/head\s*>/i.test(html)) html = html.replace(/<\/head\s*>/i, previewPolicy + previewErrorBootstrap + (rootCssLinked ? '' : injectedCss) + '</head>');
    else html = previewPolicy + previewErrorBootstrap + (rootCssLinked ? '' : injectedCss) + html;
    if (/<\/body\s*>/i.test(html)) html = html.replace(/<\/body\s*>/i, previewScript + '</body>');
    else html += previewScript;
    const frame = document.getElementById('dia-project-preview') as HTMLIFrameElement | null;
    if (frame) {
      setPreviewStatus('Preview running with local project assets. External network requests remain blocked.');
      frame.srcdoc = html;
    }
  }

  async function savePlanToProject() {
    if (!reply.trim() || savingProject || savedProjectId) return;
    const token = window.sessionStorage.getItem('iia_token') || '';
    if (!token) {
      setSaveNotice('Sign in before saving this plan to your projects.');
      return;
    }
    setSavingProject(true);
    setError('');
    setSaveNotice('');
    try {
      const meResponse = await fetch('/api/auth/me', { cache: 'no-store', headers: { authorization: `Bearer ${token}` } });
      const meData = await meResponse.json().catch(() => ({}));
      const userId = meData?.user?.id;
      if (!meResponse.ok || typeof userId !== 'string' || !userId) throw new Error('Your session has expired. Please sign in again.');
      const projectType = field === 'Digital development' ? 'software'
        : field === 'Engineering & construction' ? 'engineering'
        : field === 'Education & learning' ? 'education'
        : field === 'Business' ? 'business'
        : field === 'Research & writing' ? 'research'
        : field === 'Creative work' ? 'creative' : 'general';
      const projectName = goal.trim().split(/[\n.!?]/)[0].slice(0, 110) || 'New Dia4AI project';
      const projectResponse = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ workspaceId: userId, name: projectName, projectType, discipline: field }),
      });
      const projectData = await projectResponse.json().catch(() => ({}));
      if (!projectResponse.ok || typeof projectData.id !== 'string') {
        throw new Error(projectData.message || 'Dia could not save this project.');
      }
      setSavedProjectId(projectData.id);
      const contextResponse = await fetch(`/api/projects/${encodeURIComponent(projectData.id)}/context`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({
          kind: 'requirement',
          title: 'Project brief and Dia planning draft',
          content: `PROJECT BRIEF\n${goal.trim()}\n\nFIELD\n${field}\n\nADDITIONAL DETAILS\n${details.trim() || 'None supplied'}\n\nDIA FIRST-DRAFT PLAN\n${reply}`,
        }),
      });
      if (!contextResponse.ok) {
        const contextData = await contextResponse.json().catch(() => ({}));
        throw new Error(contextData.message || 'The project was created, but its planning note could not be attached. Open My Projects to continue.');
      }
      setSaveNotice('Project and Dia planning draft saved to your account.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save this project.');
    } finally {
      setSavingProject(false);
    }
  }

  async function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!goal.trim() || busy) return;
    setBusy(true);
    setError('');
    setReply('');
    setCapabilityMatches([]);
    const constraints = [
      'Field: ' + field,
      'Additional details: ' + (details.trim() || 'None supplied'),
      'Budget and delivery terms must be marked quote-required unless verified; do not request payment during planning.',
    ].join('\n');
    try {
      const response = await fetch('/api/dia/plan', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ task: goal.trim(), constraints }),
      });
      const data = await response.json().catch(() => ({})) as PlanResponse;
      if (!response.ok) throw new Error(typeof data.message === 'string' ? data.message : 'Dia could not prepare a plan. Please try again.');
      setCapabilityMatches(Array.isArray(data.capabilityMatches) ? data.capabilityMatches : []);
      setReply(typeof data.plan === 'string' && data.plan.trim() ? data.plan : 'Dia returned an empty plan.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Dia could not connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="build-page">
      <header className="build-nav"><Link href="/" className="brand"><span>d</span><b>Dia4AI</b></Link><nav><Link href="/shop">Explore collection</Link><Link href="/dia">Ask Dia</Link></nav></header>
      <section className="build-hero"><p className="eyebrow">HAVE AN IDEA? BUILD IT.</p><h1>Start with your goal.<br/><em>Dia helps shape the plan.</em></h1><p>Describe what you want to achieve. Dia will help organize the scope, registered capability options, questions, budget structure and next steps. Generate a first-draft plan quickly. This is planning only; no payment is taken here.</p></section>
      <div className="build-layout">
        <form className="build-form" onSubmit={createPlan}>
          <div className="form-title"><span>01</span><div><b>Describe your project</b><small>Give Dia enough context to understand the outcome.</small></div></div>
          <label htmlFor="goal">What do you want to accomplish? <i>Required</i></label>
          <textarea id="goal" required value={goal} onChange={e => setGoal(e.target.value)} maxLength={3000} rows={5} placeholder="Example: I need a complete tender document package for a small building project, including the required schedules and supporting documents."/>
          <label htmlFor="field">Which field is this for?</label>
          <select id="field" value={field} onChange={e => setField(e.target.value)}>{fields.map(item => <option key={item}>{item}</option>)}</select>
          
          <label htmlFor="details">Anything else Dia should know? <small>Optional</small></label>
          <textarea id="details" value={details} onChange={e => setDetails(e.target.value)} maxLength={2000} rows={3} placeholder="Location, standards, audience, file formats, existing materials or constraints…"/>
          <button type="submit" disabled={!goal.trim() || busy}>{busy ? 'Preparing your plan…' : 'Generate my first-draft plan ↗'}</button>
          <p className="privacy-note">Your details are sent to Dia to prepare this response. Do not include passwords, payment-card details or other secrets.</p>
        </form>
        <aside className="build-aside"><p className="eyebrow">WHAT DIA SHOULD RETURN</p><ol><li><b>Goal and scope</b><span>What outcome is being requested and what is included.</span></li><li><b>Capability and work list</b><span>Registered capabilities separated from proposed custom work that needs a quote.</span></li><li><b>Budget and quote status</b><span>No price during exploration; identify quote-required work and unknowns.</span></li><li><b>Execution roadmap</b><span>Phases, dependencies, risks and decisions needed before starting.</span></li></ol><div className="notice">Dia must not invent availability, samples, fixed prices or delivery promises. Confirmed details come before payment.</div><Link href="/shop">Browse current catalogue ↗</Link></aside>
      </div>
      {error ? <p className="build-error" role="alert">{error}</p> : null}
      {reply || editorOpen ? <section className="plan-result"><div className="eyebrow">YOUR PROJECT PLAN</div><h2>Dia's first assessment</h2>{capabilityMatches.length ? <div className="plan-matches"><b>Registered capability matches</b>{capabilityMatches.map((item) => <div key={item.id}><span><strong>{item.name}</strong><small>{item.id} · {item.category}</small></span><em className={item.status === 'planned' ? 'planned' : 'available'}>{item.status === 'planned' ? 'PLANNED · NOT AVAILABLE' : item.status.toUpperCase()}</em></div>)}</div> : <p className="plan-no-match">No registered capability matched this request. The plan may propose custom work, which requires separate scope confirmation.</p>}<div className="plan-text">{reply}</div><div className="plan-actions"><button onClick={() => window.print()}>Print / save plan</button><button onClick={savePlanToProject} disabled={savingProject || Boolean(savedProjectId)}>{savingProject ? "Saving project…" : savedProjectId ? "Saved to My Projects ✓" : "Save to My Projects ↗"}</button>{savedProjectId ? <button onClick={openProjectEditor}>Open project editor ↗</button> : null}<Link href="/projects">Open My Projects ↗</Link><Link href="/support">Ask about scope confirmation ↗</Link></div>{saveNotice ? <p className="plan-no-match" role="status">{saveNotice} {savedProjectId ? <Link href="/projects">View project ↗</Link> : <Link href="/login">Sign in ↗</Link>}</p> : null}
      {editorOpen ? <section className="plan-result" aria-label="Project code workspace">
        <div className="eyebrow">PROJECT CODE WORKSPACE</div><h2>Build your first version</h2>
        <p className="plan-no-match">Files are saved as private project records in your Dia4AI account. Use relative paths such as pages/about.html to organise files into folders. Download the current file or export all files as a ZIP archive. The preview starts from root index.html and inlines local linked CSS and JavaScript files, including nested paths and CSS imports. External network requests and server-side code remain blocked.</p>
        <div className="plan-actions" style={{ flexWrap: 'wrap' }}>{Object.keys(editorFiles).sort().map((fileName) => <button key={fileName} type="button" aria-pressed={editorFile === fileName} onClick={() => { setEditorFiles((items) => ({ ...items, [editorFile]: editorContent })); setEditorFile(fileName); setEditorContent(editorFiles[fileName] ?? ''); }}>{fileName}</button>)}<button type="button" onClick={saveEditorFile} disabled={editorSaving}>{editorSaving ? 'Saving…' : 'Save new version'}</button><button type="button" onClick={() => setShowFileHistory((open) => !open)}>{showFileHistory ? 'Hide history' : 'Version history'}</button><button type="button" onClick={downloadCurrentFile}>Download current file</button><button type="button" onClick={downloadProjectBundle}>Export project bundle</button><button type="button" onClick={runProjectPreview}>Run preview</button></div>
        {showFileHistory ? <div className="plan-result" style={{ marginTop: 12 }}><h3>{editorFile} · Version history</h3>{(editorHistory[editorFile] || []).length ? (editorHistory[editorFile] || []).map((version, index) => <div key={version.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #ffffff18' }}><span><b>{index === 0 ? 'Latest saved version' : `Version ${(editorHistory[editorFile] || []).length - index}`}</b><small style={{ display: 'block', color: '#aaa093' }}>{version.createdAt ? new Date(version.createdAt).toLocaleString() : 'Saved version'}</small></span><button type="button" onClick={() => restoreFileVersion(version)}>Load this version</button></div>) : <p className="plan-no-match">No saved versions for this file yet. Save the file to create its first version.</p>}<p className="plan-no-match">Loading a version does not overwrite history. Save it to create a new version.</p></div> : null}
        <div className="plan-actions" style={{ flexWrap: 'wrap' }}><input aria-label="New project filename" value={newFileName} onChange={(event) => setNewFileName(event.target.value)} maxLength={160} placeholder="pages/about.html" style={{ minWidth: 180, padding: 10, border: '1px solid #cbd9ca', borderRadius: 8, background: '#fbfcf9', color: '#203326', font: 'inherit' }} /><button type="button" onClick={addProjectFile} disabled={!newFileName.trim()}>Add file</button></div>
        {downloadNotice ? <p className="plan-no-match" role="status">{downloadNotice}</p> : null}
        <p className="plan-no-match">Editing: {editorFile}</p>
        <label htmlFor="dia-developer-instruction">Ask Dia Developer to change this file</label>
        <textarea id="dia-developer-instruction" value={developerInstruction} onChange={(event) => setDeveloperInstruction(event.target.value)} maxLength={2000} rows={2} placeholder="Example: Make the hero section responsive and add a clear call-to-action." style={{ width: '100%', padding: 12, border: '1px solid #cbd9ca', borderRadius: 10, background: '#fbfcf9', color: '#203326', font: 'inherit' }} />
        <div className="plan-actions"><button type="button" onClick={generateCodeDraft} disabled={!developerInstruction.trim() || developerBusy || !['index.html', 'style.css', 'script.js'].includes(editorFile)}>{developerBusy ? 'Dia is writing…' : 'Generate code draft'}</button></div>
        <p className="plan-no-match">Dia prepares a draft only. Review the code before saving; generation does not run or deploy it.</p>
        <textarea aria-label={`Edit ${editorFile}`} value={editorContent} onChange={(event) => setEditorContent(event.target.value)} maxLength={18000} rows={18} spellCheck={false} style={{ width: '100%', padding: 14, border: '1px solid #cbd9ca', borderRadius: 10, background: '#101a14', color: '#e5f1e6', fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace', fontSize: 12, lineHeight: 1.6 }} />
        {editorNotice ? <p className="plan-no-match" role="status">{editorNotice}</p> : null}
        <h3>Browser preview</h3><p className="plan-no-match" role="status" aria-live="polite">{previewStatus}</p><iframe id="dia-project-preview" title="Project preview" sandbox="allow-scripts" style={{ width: '100%', height: 360, border: '1px solid #dce6d9', borderRadius: 10, background: '#fff' }} />
      </section> : null}</section> : null}
      <footer className="build-footer"><Link href="/">← Back to Dia4AI</Link><span>Planning is not a quote or a confirmed order.</span></footer>
      <style jsx>{`
        :global(*){box-sizing:border-box}:global(body){margin:0;background:#0d0b09;color:#f2ede5;font-family:Inter,ui-sans-serif,system-ui,sans-serif}
        .build-page{min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#292117,transparent 50%),#0d0b09;padding-bottom:35px}.build-nav{max-width:1120px;margin:auto;padding:18px 24px;border-bottom:1px solid #ffffff18;display:flex;justify-content:space-between;align-items:center}.brand{display:flex;align-items:center;gap:10px;color:#f2ede5;text-decoration:none}.brand span{width:36px;height:36px;display:grid;place-items:center;border-radius:11px;background:#d3c09d;color:#17120c;font:700 23px Georgia,serif}.brand b{font-size:15px}.build-nav nav{display:flex;gap:22px;font-size:11px;color:#c9bda9}.build-nav a{text-decoration:none}
        .build-hero{max-width:1120px;margin:auto;padding:65px 24px 35px}.eyebrow{font-size:10px;letter-spacing:2px;color:#cbb995;font-weight:800}.build-hero h1{font:400 clamp(40px,6vw,64px)/1.05 Georgia,serif;letter-spacing:-2px;margin:18px 0}.build-hero h1 em{font-style:normal;color:#cbb995}.build-hero>p:last-child{max-width:690px;color:#aaa093;font-size:13px;line-height:1.85}
        .build-layout{max-width:1120px;margin:auto;padding:0 24px;display:grid;grid-template-columns:1.35fr .75fr;gap:18px;align-items:start}.build-form,.build-aside{border:1px solid #443929;border-radius:17px;background:#17130f;padding:24px}.form-title{display:flex;gap:12px;align-items:center;padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #ffffff15}.form-title>span{color:#cbb995;font-size:12px}.form-title div{display:grid;gap:4px}.form-title b{font:400 22px Georgia,serif}.form-title small{font-size:10px;color:#9f9587}
        label{display:block;margin:17px 0 8px;font-size:11px;font-weight:700;color:#e4d9c8}label i,label small{font-style:normal;font-weight:400;color:#a18f70;margin-left:6px;font-size:9px}.build-form textarea,.build-form select{width:100%;border:1px solid #403629;border-radius:9px;background:#100e0b;color:#eee7dc;padding:12px;font:inherit;font-size:12px;line-height:1.7;outline:none}.build-form textarea:focus,.build-form select:focus{border-color:#a88c60}.build-form textarea{resize:vertical}.form-pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.build-form button{width:100%;margin-top:20px;padding:14px;border:0;border-radius:9px;background:#d6c3a0;color:#1a150e;font-size:12px;font-weight:800;cursor:pointer}.build-form button:disabled{opacity:.5;cursor:not-allowed}.privacy-note{font-size:9px;color:#81786d;line-height:1.6}
        .build-aside{position:sticky;top:16px}.build-aside ol{padding:0;margin:22px 0;list-style:none;display:grid;gap:20px}.build-aside li{display:grid;gap:5px}.build-aside li>b{font-size:12px;color:#e1d3bc}.build-aside li>span{font-size:10px;color:#a69b8d;line-height:1.6}.notice{padding:13px;border-left:2px solid #b99b6c;background:#211a12;color:#b7aa96;font-size:10px;line-height:1.7}.build-aside>a{display:block;margin-top:20px;color:#d7c39f;font-size:11px;text-decoration:none}
        .plan-matches{display:grid;gap:8px;margin:18px 0;padding:14px;border:1px solid #514332;border-radius:12px;background:#15120e}.plan-matches>b{font-size:11px;color:#d9c8ab}.plan-matches>div{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px solid #ffffff12}.plan-matches>div>span{display:grid;gap:4px}.plan-matches strong{font-size:11px}.plan-matches small{font-size:9px;color:#958a7c}.plan-matches em{font-style:normal;font-size:8px;font-weight:800;letter-spacing:.06em}.plan-matches em.available{color:#b6c49a}.plan-matches em.planned{color:#e6a28f}.plan-no-match{font-size:10px;color:#d6b58b;line-height:1.6}.plan-result{max-width:1072px;margin:20px auto;padding:0 24px}.build-error{color:#f0a99b;font-size:12px}.plan-result{padding:24px;border:1px solid #6a573b;border-radius:16px;background:#17130f}.plan-result h2{font:400 28px Georgia,serif;margin:12px 0 20px}.plan-text{white-space:pre-wrap;color:#d9d0c3;font-size:13px;line-height:1.85}.plan-actions{display:flex;gap:15px;align-items:center;margin-top:22px}.plan-actions button{padding:10px 14px;border:1px solid #7b684b;border-radius:8px;background:transparent;color:#e0cfb2}.plan-actions a{color:#d7c39f;font-size:11px;text-decoration:none}.build-footer{max-width:1120px;margin:30px auto 0;padding:20px 24px;border-top:1px solid #ffffff15;display:flex;justify-content:space-between;color:#8f8578;font-size:10px}.build-footer a{color:#d7c39f;text-decoration:none}
        @media(max-width:760px){.build-layout{grid-template-columns:1fr;padding:0 14px}.build-hero{padding:48px 18px 28px}.build-form,.build-aside{padding:19px}.build-aside{position:static}.form-pair{grid-template-columns:1fr}.build-footer{padding:18px;gap:14px;flex-wrap:wrap}}

        /* Green Dia planning journey */
        :global(body){background:#f6f8f2;color:#172b20}
        .build-page{background:radial-gradient(ellipse at 70% 0%,#e6f0dc,transparent 48%),#f6f8f2;color:#172b20}
        .build-nav{border-color:#dfe8dc}
        .brand{color:#172b20}.brand span{background:#176b45;color:#fff}
        .build-nav nav{color:#58705d}.build-nav nav a{color:#58705d}
        .eyebrow{color:#39734b}
        .build-hero h1{color:#172b20}.build-hero h1 em{color:#176b45}
        .build-hero>p:last-child{color:#68776c}
        .build-form,.build-aside,.plan-result{border-color:#dce6d9;background:#fff;box-shadow:0 12px 32px #1d4b2608}
        .form-title{border-color:#e6ede2}.form-title>span{color:#4c8757}.form-title small{color:#748276}
        label{color:#314a38}label i,label small{color:#6c9270}
        .build-form textarea,.build-form select{border-color:#dce6d9;background:#fbfcf9;color:#203326}
        .build-form textarea:focus,.build-form select:focus{border-color:#6fa475;box-shadow:0 0 0 3px #6fa47520}
        .build-form button{background:#176b45;color:#fff}.build-form button:hover{background:#0e4d34}
        .privacy-note{color:#7d897f}
        .build-aside li>b{color:#294c34}.build-aside li>span{color:#718075}
        .notice{border-left-color:#75a96f;background:#f0f6eb;color:#526b55}
        .build-aside>a,.plan-actions a{color:#176b45}
        .plan-matches{border-color:#dce6d9;background:#f7faf4}.plan-matches>b{color:#294c34}
        .plan-matches>div{border-color:#e5ede1}.plan-matches small{color:#78877b}
        .plan-matches em.available{color:#28734a}.plan-matches em.planned{color:#a46a48}
        .plan-no-match{color:#8a6841}
        .plan-result h2{color:#203326}.plan-text{color:#405446}
        .plan-actions button{border-color:#b8ceb5;color:#286644}
        .build-error{color:#a8342c}
        .build-footer{border-color:#dfe8dc;color:#849087}.build-footer a{color:#176b45}
      `}</style>
    </main>
  );
}
