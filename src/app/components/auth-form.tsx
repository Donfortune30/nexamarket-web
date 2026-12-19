'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';

type AuthFormProps = { mode: 'login' | 'register'; audience?: 'customer' | 'admin' };

export default function AuthForm({ mode, audience = 'customer' }: AuthFormProps) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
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
      window.location.assign(audience === 'admin' ? '/admin' : '/account');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A network error occurred. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}><p className="auth-form-audience">{audience === "admin" ? "Administrator sign-in form" : isRegister ? "Customer registration form" : "Customer sign-in form"}</p>
      {isRegister && <>
        <label className="field-required" htmlFor="firstName">First name</label>
        <input id="firstName" name="firstName" autoComplete="given-name" required maxLength={60} />
        <label className="field-required" htmlFor="lastName">Last name</label>
        <input id="lastName" name="lastName" autoComplete="family-name" required maxLength={60} />
      </>}
      <label className="field-required" htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} />
      <label className="field-required" htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 10 : 1} />
      {isRegister && <p className="form-hint">Use at least 10 characters with uppercase and lowercase letters, a number and a symbol.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Please wait…' : audience === 'admin' ? 'Sign in to admin workspace' : isRegister ? 'Create customer account' : 'Sign in securely'}</button>
      <p className="form-switch">
        {audience === 'admin' ? <Link href="/login">Return to customer sign in</Link> : <>{isRegister ? 'Already have an account? ' : 'New to NexaMarket? '}<Link href={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></>}
      </p>
    </form>
  );
}
