'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import SiteHeader from '@/components/SiteHeader';
import { signIn, signUp } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    try {
      await signIn(String(fd.get('email')), String(fd.get('password')));
      router.push('/home');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email'));
    const password = String(fd.get('password'));
    const confirm = String(fd.get('confirm'));
    const username = String(fd.get('username'));
    if (password !== confirm) {
      setError('Passwords do not match');
      setBusy(false);
      return;
    }
    try {
      await signUp(email, password, username);
      await signIn(email, password);
      router.push('/home');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SiteHeader subtitle="Login" />
      <main>
        <div className="card auth-card">
          <div className="auth-tabs">
            <button className={`tab-btn ${tab === 'login' ? 'active' : ''}`}
              onClick={() => { setTab('login'); setError(''); }} type="button">Login</button>
            <button className={`tab-btn ${tab === 'register' ? 'active' : ''}`}
              onClick={() => { setTab('register'); setError(''); }} type="button">Register</button>
          </div>

          {error && <div className="auth-error" style={{ display: 'block' }}>{error}</div>}

          {tab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="login-email">Email</label>
                <input id="login-email" name="email" type="email" required autoComplete="email" />
              </div>
              <div className="form-group">
                <label htmlFor="login-password">Password</label>
                <input id="login-password" name="password" type="password" required autoComplete="current-password" />
              </div>
              <button className="btn" type="submit" disabled={busy}>
                {busy ? 'Logging in...' : 'Login'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="register-username">Username</label>
                <input id="register-username" name="username" required />
              </div>
              <div className="form-group">
                <label htmlFor="register-email">Email</label>
                <input id="register-email" name="email" type="email" required autoComplete="email" />
              </div>
              <div className="form-group">
                <label htmlFor="register-password">Password</label>
                <input id="register-password" name="password" type="password" required autoComplete="new-password" />
              </div>
              <div className="form-group">
                <label htmlFor="register-confirm">Confirm Password</label>
                <input id="register-confirm" name="confirm" type="password" required autoComplete="new-password" />
              </div>
              <button className="btn" type="submit" disabled={busy}>
                {busy ? 'Creating account...' : 'Register'}
              </button>
            </form>
          )}

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <a href="/" style={{ color: 'var(--color-text-light)', fontSize: '0.9rem' }}>← Back to home</a>
          </div>
        </div>
      </main>
    </>
  );
}