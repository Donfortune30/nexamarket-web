'use client';

import { FormEvent, useState } from 'react';

type Verification = {
  status?: string;
  legalBusinessName?: string;
  cacRegistrationNumber?: string;
  businessAddress?: string;
  reviewNote?: string | null;
  submittedAt?: string;
};

export default function BusinessVerificationForm({ emailVerified, verification }: { emailVerified: boolean; verification: Verification | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const status = verification?.status || 'NOT_SUBMITTED';
  const locked = status === 'VERIFIED' || status === 'PENDING';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const form = new FormData(event.currentTarget);
    const payload = {
      legalBusinessName: String(form.get('legalBusinessName') || ''),
      cacRegistrationNumber: String(form.get('cacRegistrationNumber') || ''),
      businessAddress: String(form.get('businessAddress') || ''),
    };
    try {
      const response = await fetch('/api/vendors/business-verification', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Business verification could not be submitted.');
      setMessage(data.message || 'Your CAC registration details have been submitted for manual review.');
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit business verification.');
    } finally { setBusy(false); }
  }

  return <section className="business-verification-card">
    <div className="business-verification-heading">
      <div><p className="eyebrow">CAC BUSINESS VERIFICATION</p><h2>Verify your registered business</h2><p>Enter your CAC registration details. A NexaMarket administrator will cross-check the registered name, number and address against official CAC records. No document upload is required.</p></div>
      <span className={'business-verification-status status-' + status.toLowerCase().replaceAll('_','-')}>{status.replaceAll('_',' ')}</span>
    </div>
    {verification?.reviewNote && <p className="business-review-note"><strong>Review note:</strong> {verification.reviewNote}</p>}
    {status === 'PENDING' && <p className="muted">Your CAC details were submitted {verification?.submittedAt ? new Date(verification.submittedAt).toLocaleDateString('en-NG') : ''} and are awaiting a manual registry check.</p>}
    {status === 'VERIFIED' && <p className="success">Your CAC registration details have been checked against official records. Your seller application can now proceed to its final review.</p>}
    {!emailVerified && <p className="business-verification-warning">Verify your account email address before submitting CAC details.</p>}
    {!locked && <form className="business-verification-form" onSubmit={submit}>
      <label htmlFor="legalBusinessName">Registered business name</label>
      <input id="legalBusinessName" name="legalBusinessName" required minLength={2} maxLength={160} defaultValue={verification?.legalBusinessName || ''} disabled={!emailVerified || busy} />
      <label htmlFor="cacRegistrationNumber">CAC registration number</label>
      <input id="cacRegistrationNumber" name="cacRegistrationNumber" required minLength={5} maxLength={40} pattern="[A-Za-z0-9/-]+" placeholder="e.g. RC123456" defaultValue={verification?.cacRegistrationNumber || ''} disabled={!emailVerified || busy} />
      <label htmlFor="businessAddress">Registered business address</label>
      <textarea id="businessAddress" name="businessAddress" required minLength={8} maxLength={300} rows={3} defaultValue={verification?.businessAddress || ''} disabled={!emailVerified || busy} />
      <p className="business-document-privacy">Submit only your registered business details. Do not enter BVN, NIN, passwords or personal identity information. An administrator records the official CAC lookup result before approval.</p>
      {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
      {message && <p className="vendor-message vendor-success" role="status">{message}</p>}
      <button type="submit" disabled={!emailVerified || busy}>{busy ? 'Submitting…' : status === 'NOT_SUBMITTED' ? 'Submit business details' : 'Resubmit corrected details'}</button>
    </form>}
  </section>;
}
