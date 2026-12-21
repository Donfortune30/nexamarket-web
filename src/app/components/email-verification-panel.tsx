'use client';

import { useState } from 'react';

type Props = { email: string; verified: boolean };

export default function EmailVerificationPanel({ email, verified }: Props) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function requestLink() {
    setLoading(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/auth/email-verification/request', { method: 'POST' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Email verification is not available yet.');
      setSent(true); setMessage(data.message || 'Check your inbox for the verification link.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request a verification email.');
    } finally { setLoading(false); }
  }

  return <section className="email-verification-panel" aria-live="polite">
    <div>
      <span className={verified ? 'verification-indicator is-verified' : 'verification-indicator'}>{verified ? 'Verified' : 'Not verified'}</span>
      <h2>Email address</h2>
      <p>{email}</p>
      <small>{verified ? 'Your email address has been confirmed.' : 'Confirm control of this email address before submitting business verification documents.'}</small>
    </div>
    {!verified && <button type="button" onClick={requestLink} disabled={loading || sent}>{loading ? 'Sending…' : sent ? 'Email sent' : 'Send verification link'}</button>}
    {message && <p className="email-verification-message">{message}</p>}
    {error && <p className="email-verification-error" role="alert">{error}</p>}
  </section>;
}
