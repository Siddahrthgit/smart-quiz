'use client';

import { useEffect, useState } from 'react';

type Profile = { id: string; name?: string; email?: string };

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const token = window.sessionStorage.getItem('iia_token') || '';
      if (!token) {
        if (active) {
          setError('Sign in to view your IIA profile.');
          setLoading(false);
        }
        return;
      }
      try {
        const response = await fetch('/api/auth/me', {
          cache: 'no-store',
          headers: { authorization: `Bearer ${token}` },
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.user?.id) throw new Error('Your session has expired. Please sign in again.');
        if (active) setProfile({
          id: String(data.user.id),
          name: typeof data.user.name === 'string' ? data.user.name : '',
          email: typeof data.user.email === 'string' ? data.user.email : '',
        });
      } catch (failure) {
        if (active) setError(failure instanceof Error ? failure.message : 'Could not load your profile.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    return () => { active = false; };
  }, []);


  async function saveProfile() {
    const token = window.sessionStorage.getItem('iia_token') || '';
    if (!token || !profile) { setError('Sign in to update your profile.'); return; }
    setSaving(true); setError(''); setStatus('');
    try {
      const response = await fetch('/api/auth/me', { method: 'PATCH', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ name: profile.name || '' }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.user) throw new Error(data.message || 'Could not update profile.');
      setProfile({ id: data.user.id, name: data.user.name, email: data.user.email });
      window.sessionStorage.setItem('iia_user', JSON.stringify(data.user));
      setStatus('Profile name updated across your IIA account.');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Could not update profile.'); }
    finally { setSaving(false); }
  }

  function signOut() {
    window.sessionStorage.removeItem('iia_token');
    window.sessionStorage.removeItem('iia_user');
    window.location.assign('/login');
  }

  const shell: React.CSSProperties = {
    minHeight: '100vh', background: '#090a09', color: '#f4f0e7',
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif', padding: '32px 20px',
  };
  const panel: React.CSSProperties = {
    width: 'min(720px, 100%)', margin: '32px auto', padding: 26,
    border: '1px solid #2b2a25', borderRadius: 18, background: '#10110f',
  };

  return (
    <main style={shell}>
      <header style={{ width: 'min(920px,100%)', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <a href="/app" style={{ color: '#d7bd8a', textDecoration: 'none', fontWeight: 800 }}>← Back to IIA Dashboard</a>
        <span style={{ color: '#a6a095', fontSize: 12 }}>Integrated Intelligence Agent</span>
      </header>
      <section style={panel}>
        <p style={{ color: '#d7bd8a', fontSize: 11, fontWeight: 800, letterSpacing: '.14em' }}>ACCOUNT</p>
        <h1 style={{ fontSize: 30, margin: '8px 0' }}>Your profile</h1>
        <p style={{ color: '#a6a095', lineHeight: 1.6 }}>Your account identity across IIA Business, Learn and Workplace.</p>
        {loading ? <p role="status">Loading your profile…</p> : null}
        {!loading && error ? (
          <div role="alert" style={{ padding: 16, borderRadius: 12, background: '#211b11', color: '#e8d2a7' }}>
            <p>{error}</p><a href="/login" style={{ color: '#e8d2a7' }}>Sign in</a>
          </div>
        ) : null}
        {!loading && profile ? (
          <>
            <div style={{ display: 'grid', gap: 14, padding: 18, border: '1px solid #2b2a25', borderRadius: 12 }}>
              <label style={{ display: 'grid', gap: 7, color: '#a6a095' }}>Display name<input aria-label="Display name" maxLength={100} value={profile.name || ''} onChange={event => setProfile({ ...profile, name: event.target.value })} style={{ border: '1px solid #514735', borderRadius: 9, background: '#090a09', color: '#f4f0e7', padding: 11, font: 'inherit' }} /></label>
              <div><span style={{ color: '#a6a095', display: 'block', marginBottom: 5 }}>Email (account identifier)</span><span>{profile.email || 'Not provided'}</span></div>
              <div><span style={{ color: '#a6a095', display: 'block', marginBottom: 5 }}>Account ID</span><span style={{ fontSize: 12, overflowWrap: 'anywhere' }}>{profile.id}</span></div>
            </div>
            {status ? <p role="status" style={{ color: '#b9c99d' }}>{status}</p> : null}
            {error ? <p role="alert" style={{ color: '#e8b8a7' }}>{error}</p> : null}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><button disabled={saving} onClick={() => void saveProfile()} style={{ border: '1px solid #514735', borderRadius: 10, background: '#d7bd8a', color: '#211b11', padding: '11px 15px', cursor: 'pointer', fontWeight: 700 }}>{saving ? 'Saving…' : 'Save profile'}</button><button onClick={signOut} style={{ border: '1px solid #514735', borderRadius: 10, background: '#171815', color: '#f4f0e7', padding: '11px 15px', cursor: 'pointer' }}>Sign out</button></div>
            <p style={{ color: '#a6a095', fontSize: 13, lineHeight: 1.6 }}>Email changes, avatar management, preferences and account deletion are not available yet. Email remains read-only to avoid changing account identity without an email verification flow.</p>
          </>
        ) : null}
      </section>
    </main>
  );
}
