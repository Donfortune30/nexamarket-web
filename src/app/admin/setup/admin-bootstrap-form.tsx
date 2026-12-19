'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

export default function AdminBootstrapForm() {
  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/bootstrap-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret }),
        cache: 'no-store',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Administrator setup could not be completed.');
      setSecret('');
      setComplete(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Administrator setup could not be completed.');
    } finally { setBusy(false); }
  }

  if (complete) return <section className="admin-setup-card" role="status">
    <div className="admin-setup-icon">✓</div>
    <h1>Administrator access enabled</h1>
    <p>Your account has been promoted. For security, your current session has been closed.</p>
    <Link className="admin-primary-link" href="/login">Sign in to Admin</Link>
  </section>;

  return <section className="admin-setup-card">
    <p className="eyebrow">ONE-TIME ACCOUNT SETUP</p>
    <h1>Set up the first administrator</h1>
    <p>This setup can only be completed once. It promotes the customer account you are currently signed in with. Make sure you are using the account that should own marketplace administration.</p>
    <form onSubmit={submit} className="admin-setup-form"><p className="auth-form-audience">Admin account setup form</p><p className="form-legend">Fields marked with a red * are required.</p>
      <label className="field-required" htmlFor="admin-bootstrap-secret">Administrator setup code</label>
      <input id="admin-bootstrap-secret" type="password" value={secret} onChange={event => setSecret(event.target.value)} autoComplete="off" required minLength={32} maxLength={256} placeholder="Paste the setup code from Render" />
      {error && <p className="admin-alert admin-alert-error" role="alert">{error}</p>}
      <button className="admin-primary-link" type="submit" disabled={busy || secret.length < 32}>{busy ? 'Securing administrator access…' : 'Enable administrator access'}</button>
    </form>
    <p className="admin-setup-footnote">Never share this setup code. It is used once and is not saved in your browser.</p>
    <Link href="/" className="cart-continue-link">Return to marketplace</Link>
  </section>;
}
