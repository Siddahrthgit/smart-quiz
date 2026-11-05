'use client';

import { useEffect, useState } from 'react';

type Profile = { id: string; name?: string; email?: string };

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
            <dl style={{ display: 'grid', gridTemplateColumns: '130px minmax(0,1fr)', gap: '14px 18px', padding: 18, border: '1px solid #2b2a25', borderRadius: 12 }}>
              <dt style={{ color: '#a6a095' }}>Name</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{profile.name || 'Not provided'}</dd>
              <dt style={{ color: '#a6a095' }}>Email</dt><dd style={{ margin: 0, overflowWrap: 'anywhere' }}>{profile.email || 'Not provided'}</dd>
              <dt style={{ color: '#a6a095' }}>Account ID</dt><dd style={{ margin: 0, fontSize: 12, overflowWrap: 'anywhere' }}>{profile.id}</dd>
            </dl>
            <p style={{ color: '#a6a095', fontSize: 13, lineHeight: 1.6 }}>
              Profile editing, avatar management, preferences and account deletion controls are not yet connected. This page currently displays the authenticated account details returned by the existing account API.
            </p>
            <button onClick={signOut} style={{ border: '1px solid #514735', borderRadius: 10, background: '#171815', color: '#f4f0e7', padding: '11px 15px', cursor: 'pointer' }}>Sign out</button>
          </>
        ) : null}
      </section>
    </main>
  );
}
