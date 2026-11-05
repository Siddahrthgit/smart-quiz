'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';

type Member = { id: string; userId: string; name: string; email: string; role: 'owner' | 'editor' | 'viewer'; createdAt: string };

export default function WorkspaceMembers({ token, workspaceId }: { token: string; workspaceId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'editor' | 'viewer'>('editor');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/workspaces/${encodeURIComponent(workspaceId)}/members`, {
        headers: { authorization: `Bearer ${token}` }, cache: 'no-store',
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not load workspace members.');
      setMembers(Array.isArray(payload.members) ? payload.members : []);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not load workspace members.');
    } finally { setLoading(false); }
  }, [token, workspaceId]);

  useEffect(() => { void load(); }, [load]);

  const addMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/workspaces/${encodeURIComponent(workspaceId)}/members`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: email.trim(), role }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || 'Could not add workspace member.');
      setEmail(''); setNotice('Registered account added to this workspace. No invitation email was sent.');
      await load();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not add workspace member.');
    } finally { setBusy(false); }
  };

  const removeMember = async (member: Member) => {
    if (busy || member.role === 'owner') return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/workspaces/${encodeURIComponent(workspaceId)}/members/${encodeURIComponent(member.userId)}`, {
        method: 'DELETE', headers: { authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message || 'Could not remove workspace member.');
      }
      setNotice(`${member.name} was removed from this workspace.`);
      await load();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not remove workspace member.');
    } finally { setBusy(false); }
  };

  return (
    <section aria-labelledby="workspace-members-heading" style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(168,180,255,.18)' }}>
      <h3 id="workspace-members-heading" style={{ margin: '0 0 6px' }}>Workspace access</h3>
      <p style={{ color: '#aeb9d8', lineHeight: 1.5 }}>Add an existing IIA account as an editor or viewer. Adding someone does not send an email invitation.</p>
      <form onSubmit={addMember} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '12px 0' }}>
        <label style={{ flex: '1 1 220px' }}>Account email
          <input type="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} placeholder="colleague@example.com"
            style={{ display: 'block', width: '100%', marginTop: 5, border: '1px solid #465276', borderRadius: 9, padding: 10, background: '#0a1022', color: '#fff' }} />
        </label>
        <label>Role
          <select value={role} onChange={event => setRole(event.target.value as 'editor' | 'viewer')}
            style={{ display: 'block', marginTop: 5, border: '1px solid #465276', borderRadius: 9, padding: 10, background: '#0a1022', color: '#fff' }}>
            <option value="editor">Editor</option><option value="viewer">Viewer</option>
          </select>
        </label>
        <button type="submit" disabled={busy || !email.trim()} style={{ alignSelf: 'end', border: 0, borderRadius: 9, padding: '10px 14px', background: '#6374df', color: '#fff', fontWeight: 700 }}>
          {busy ? 'Working…' : 'Add account'}
        </button>
      </form>
      {loading ? <p>Loading members…</p> : (
        <ul style={{ display: 'grid', gap: 8, padding: 0, listStyle: 'none' }}>
          {members.map(member => <li key={member.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap', border: '1px solid rgba(168,180,255,.14)', borderRadius: 10, padding: 10 }}>
            <span><strong>{member.name}</strong><br /><small style={{ color: '#aeb9d8' }}>{member.email} · {member.role}</small></span>
            {member.role !== 'owner' ? <button type="button" onClick={() => void removeMember(member)} disabled={busy} style={{ border: '1px solid #6674aa', borderRadius: 8, padding: '7px 10px', background: 'transparent', color: '#e8edff' }}>Remove</button> : <small>Workspace owner</small>}
          </li>)}
        </ul>
      )}
      {notice ? <p role="status" style={{ color: '#a9e5c0' }}>{notice}</p> : null}
      {error ? <p role="alert" style={{ color: '#ffaaaa' }}>{error}</p> : null}
    </section>
  );
}
