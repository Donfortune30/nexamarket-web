'use client';

import { FormEvent, useState } from 'react';

export default function NewsletterSignup() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [consent, setConsent] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    if (!consent) { setMessage('Please confirm that you agree to receive marketplace updates.'); return; }
    setBusy(true);
    try {
      const rawBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://nexamarket-api.onrender.com/api/v1';
      const base = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;
      const response = await fetch(base + '/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, firstName, source: 'homepage', consent }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'We could not save your subscription. Please try again.');
      setMessage(data.message || 'You are subscribed.');
      setEmail('');
      setFirstName('');
      setConsent(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not save your subscription.');
    } finally { setBusy(false); }
  }

  return <section className="newsletter-signup" aria-labelledby="newsletter-heading">
    <div><p className="eyebrow">STAY IN THE LOOP</p><h2 id="newsletter-heading">Get marketplace updates</h2><p>New stores, product discoveries and important marketplace news.</p></div>
    <form onSubmit={submit}>
      <div className="newsletter-fields">
        <input aria-label="First name (optional)" placeholder="First name (optional)" value={firstName} onChange={event=>setFirstName(event.target.value)} maxLength={80} />
        <input aria-label="Email address" type="email" placeholder="Your email address" value={email} onChange={event=>setEmail(event.target.value)} required maxLength={254} />
        <button type="submit" disabled={busy || !consent}>{busy ? 'Saving…' : 'Subscribe'}</button>
      </div>
      <label className="newsletter-consent"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} /> I agree to receive NexaMarket marketing emails and understand I can unsubscribe at any time. See our <a href="/privacy">Privacy Policy</a>.</label>
      {message && <p className="newsletter-message" role="status">{message}</p>}
    </form>
  </section>;
}
