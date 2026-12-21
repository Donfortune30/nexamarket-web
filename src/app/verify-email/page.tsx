'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function VerifyEmailPage() {
  const params = useSearchParams();
  const [state, setState] = useState<'loading'|'success'|'error'>('loading');
  const [message, setMessage] = useState('Confirming your email address…');

  useEffect(() => {
    const token = params.get('token');
    if (!token) { setState('error'); setMessage('This verification link is incomplete. Request a new link from your account.'); return; }
    let active = true;
    fetch('/api/auth/email-verification/confirm', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'This verification link is invalid or has expired.');
      if (active) { setState('success'); setMessage(data.message || 'Your email address has been verified.'); }
    }).catch(error => {
      if (active) { setState('error'); setMessage(error instanceof Error ? error.message : 'Verification could not be completed.'); }
    });
    return () => { active = false; };
  }, [params]);

  return <main className="auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <section className="auth-card verification-result">
      <p className="eyebrow">EMAIL CONFIRMATION</p>
      <h1>{state === 'success' ? 'Email verified' : state === 'error' ? 'Verification unsuccessful' : 'Verifying email'}</h1>
      <p className={state === 'error' ? 'error' : state === 'success' ? 'success' : 'muted'} role="status">{message}</p>
      {state !== 'loading' && <Link className="button" href="/account">Return to your account</Link>}
    </section>
  </main>;
}
