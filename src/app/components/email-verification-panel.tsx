'use client';

import { useState } from 'react';

type Props = { email: string; verified: boolean };

export default function EmailVerificationPanel({ email, verified }: Props) {
  const [requested, setRequested] = useState(false);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function requestCode() {
    setLoading(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/auth/email-verification/request', { method: 'POST' });
      const data = await response.json();
      if (response.status === 401) { window.location.assign('/login?next=%2Faccount'); return; }
      if (!response.ok) throw new Error(data.message || 'Unable to request a verification code.');
      setRequested(true); setMessage(data.message || 'Your request is in the administrator queue.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request a verification code.');
    } finally { setLoading(false); }
  }

  async function confirmCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setConfirming(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/auth/email-verification/confirm', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: code }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'The verification code is invalid or expired.');
      setMessage(data.message || 'Email verified successfully.');
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify this email address.');
    } finally { setConfirming(false); }
  }

  return <section className="email-verification-panel" aria-live="polite">
    <div>
      <span className={verified ? 'verification-indicator is-verified' : 'verification-indicator'}>{verified ? 'Verified' : 'Not verified'}</span>
      <h2>Email address</h2>
      <p>{email}</p>
      <small>{verified ? 'Your email address has been confirmed.' : 'Request a one-time code. A NexaMarket administrator will send it to this registered email address.'}</small>
    </div>
    {!verified && !requested && <button type="button" onClick={requestCode} disabled={loading}>{loading ? 'Submitting request…' : 'Request verification code'}</button>}
    {!verified && requested && <form className="email-verification-code-form" onSubmit={confirmCode}>
      <label htmlFor="email-verification-code">6-digit verification code</label>
      <input id="email-verification-code" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
      <button type="submit" disabled={confirming || code.length !== 6}>{confirming ? 'Verifying…' : 'Verify email'}</button>
    </form>}
    {message && <p className="email-verification-message">{message}</p>}
    {error && <p className="email-verification-error" role="alert">{error}</p>}
  </section>;
}
