'use client';

import { FormEvent, useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.token !== 'string' || !payload.user) {
        throw new Error(payload.message || 'Unable to sign in. Please try again.');
      }

      window.sessionStorage.setItem('iia_token', payload.token);
      window.sessionStorage.setItem('iia_user', JSON.stringify(payload.user));
      window.location.assign('/workspace');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#0b0f1a',
      color: '#eef2ff',
      fontFamily: 'Arial, sans-serif',
      padding: 24,
    }}>
      <section style={{
        width: 'min(100%, 440px)',
        background: '#121a2d',
        border: '1px solid rgba(173, 189, 255, 0.2)',
        borderRadius: 20,
        padding: 28,
        boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
      }}>
        <p style={{ margin: 0, color: '#aebdff', letterSpacing: '0.14em', fontSize: 12, fontWeight: 700 }}>IIA LOGIN</p>
        <h1 style={{ margin: '12px 0 10px', fontSize: '2rem' }}>Welcome back</h1>
        <p style={{ margin: '0 0 20px', color: '#b6c1dc', lineHeight: 1.6 }}>
          Sign in to continue in your workspace, quiz dashboard, and private documents.
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <label style={{ display: 'grid', gap: 8 }}>
            <span style={{ color: '#dfe6ff', fontWeight: 600 }}>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              style={{ background: '#0d1321', color: '#fff', border: '1px solid rgba(173,189,255,0.25)', borderRadius: 10, padding: '12px 14px' }}
            />
          </label>

          <label style={{ display: 'grid', gap: 8 }}>
            <span style={{ color: '#dfe6ff', fontWeight: 600 }}>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              style={{ background: '#0d1321', color: '#fff', border: '1px solid rgba(173,189,255,0.25)', borderRadius: 10, padding: '12px 14px' }}
            />
          </label>

          {error ? <p role="alert" style={{ margin: 0, color: '#ffb3b5' }}>{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            style={{
              border: 'none',
              borderRadius: 10,
              padding: '12px 14px',
              background: 'linear-gradient(135deg, #7c8bff, #4bb7ff)',
              color: '#fff',
              fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p style={{ marginTop: 18, color: '#b9c4dc', textAlign: 'center' }}>
          Need an account?{' '}
          <a href="/signup" style={{ color: '#a9c4ff', textDecoration: 'none' }}>Create one</a>
        </p>
        <p style={{ marginTop: 8, textAlign: 'center' }}>
          <a href="/" style={{ color: '#a9c4ff', textDecoration: 'none' }}>← Back to IIA</a>
        </p>
      </section>
    </main>
  );
}
