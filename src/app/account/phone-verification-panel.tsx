'use client';

import { useEffect, useState } from 'react';

type Status = { phone: string | null; verified: boolean; verifiedAt?: string | null };

export default function PhoneVerificationPanel({ initialPhone }: { initialPhone?: string | null }) {
  const [phone, setPhone] = useState(initialPhone || '');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<Status>({ phone: initialPhone || null, verified: false });
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function refreshStatus() {
    const response = await fetch('/api/auth/phone-verification/status', { cache: 'no-store' });
    const data = await response.json();
    if (response.ok) {
      setStatus(data);
      if (data.phone) setPhone(data.phone);
    }
  }

  useEffect(() => { void refreshStatus().catch(() => undefined); }, []);

  async function requestCode() {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/auth/phone-verification/request', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to send verification code.');
      setStep('code');
      setNotice(data.message || 'Verification code sent. Check your SMS messages.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to send verification code.');
    } finally { setBusy(false); }
  }

  async function confirmCode() {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/auth/phone-verification/confirm', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to verify phone number.');
      setStatus({ phone: data.phone, verified: true, verifiedAt: data.verifiedAt });
      setPhone(data.phone);
      setCode('');
      setStep('phone');
      setNotice('Your phone number has been verified.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to verify phone number.');
    } finally { setBusy(false); }
  }

  return (
    <section className="phone-verification-panel" aria-labelledby="phone-verification-title">
      <div className="phone-verification-heading">
        <div><p className="eyebrow">PHONE SECURITY</p><h2 id="phone-verification-title">Phone number verification</h2>
          <p>Verify your number to help protect your account and support important account updates.</p></div>
        <span className={status.verified ? 'phone-verification-status is-verified' : 'phone-verification-status'}>
          {status.verified ? 'Verified' : 'Not verified'}
        </span>
      </div>
      {step === 'phone' ? <>
        <label htmlFor="verification-phone">Mobile number (include country code)</label>
        <input id="verification-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={16}
          placeholder="+2348012345678" value={phone} onChange={e => setPhone(e.target.value)} />
        <p className="phone-verification-hint">Use international format, for example +234 followed by your number.</p>
        <button type="button" className="phone-verification-button" disabled={busy || !/^\+[1-9]\d{7,14}$/.test(phone.trim())} onClick={() => void requestCode()}>
          {busy ? 'Sending code…' : status.verified ? 'Verify a different number' : 'Send verification code'}
        </button>
      </> : <>
        <label htmlFor="verification-code">6-digit verification code</label>
        <input id="verification-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}
          placeholder="Enter SMS code" value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        <p className="phone-verification-hint">The code expires in 10 minutes. For your security, never share it with anyone.</p>
        <div className="phone-verification-actions">
          <button type="button" className="phone-verification-button" disabled={busy || code.length !== 6} onClick={() => void confirmCode()}>{busy ? 'Verifying…' : 'Verify phone number'}</button>
          <button type="button" className="phone-verification-secondary" disabled={busy} onClick={() => { setStep('phone'); setCode(''); }}>Change number</button>
        </div>
      </>}
      {error && <p className="phone-verification-message is-error" role="alert">{error}</p>}
      {notice && <p className="phone-verification-message is-success" role="status">{notice}</p>}
    </section>
  );
}
