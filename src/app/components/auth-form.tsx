'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';

type AuthFormProps = { mode: 'login' | 'register' };

export default function AuthForm({ mode }: AuthFormProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  useEffect(() => { const code = new URLSearchParams(window.location.search).get('ref'); if (code) setReferralCode(code.trim().toUpperCase()); }, []);
  const isRegister = mode === 'register';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = isRegister
      ? {
          firstName: String(form.get('firstName') || ''),
          lastName: String(form.get('lastName') || ''),
          email: String(form.get('email') || ''),
          password: String(form.get('password') || ''),
          acceptTerms: form.get('acceptTerms') === 'on',
          acceptPrivacy: form.get('acceptPrivacy') === 'on',
          referralCode: String(form.get('referralCode') || '').trim() || undefined,
        }
      : {
          email: String(form.get('email') || ''),
          password: String(form.get('password') || ''),
        };

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to authenticate. Please try again.');
      window.location.assign('/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A network error occurred. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}><p className="auth-form-audience">{isRegister ? "Customer registration form" : "Customer sign-in form"}</p>
      {isRegister && <>
        <label className="field-required" htmlFor="firstName">First name</label>
        <input id="firstName" name="firstName" autoComplete="given-name" required maxLength={60} />
        <label className="field-required" htmlFor="lastName">Last name</label>
        <input id="lastName" name="lastName" autoComplete="family-name" required maxLength={60} />
      </>}
      {isRegister && <><label htmlFor="referralCode">Referral code <span className="muted">(Optional)</span></label><input id="referralCode" name="referralCode" autoComplete="off" maxLength={24} value={referralCode} onChange={event => setReferralCode(event.target.value.toUpperCase())} placeholder="Enter a friend's code" /></>}
      <label className="field-required" htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
      <label className="field-required" htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 10 : 1} />
      {isRegister && <>
        <p className="form-hint">Use at least 10 characters with uppercase and lowercase letters, a number and a symbol.</p>
        <label className="consent-check"><input type="checkbox" name="acceptTerms" required /> <span>I have read and agree to the <Link href="/terms" target="_blank">Terms of Service (v1)</Link>.</span></label>
        <label className="consent-check"><input type="checkbox" name="acceptPrivacy" required /> <span>I have read the <Link href="/privacy" target="_blank">Privacy Policy (v1)</Link> and acknowledge how my information is handled.</span></label>
      </>}
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create customer account' : 'Sign in securely'}</button>
      {!isRegister && <p className="form-switch"><Link href="/forgot-password">Forgot your password?</Link></p>}
      <p className="form-switch">{isRegister ? 'Already have an account? ' : 'New to NexaMarket? '}<Link href={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
    </form>
  );
}
