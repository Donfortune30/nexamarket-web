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
    const file = form.get('document');
    if (!(file instanceof File) || !file.size) { setError('Choose your CAC certificate or business registration document.'); setBusy(false); return; }
    try {
      const upload = new FormData(); upload.set('document', file);
      const uploaded = await fetch('/api/vendors/business-verification/document', { method: 'POST', body: upload });
      const uploadData = await uploaded.json();
      if (!uploaded.ok) throw new Error(uploadData.message || 'The document could not be uploaded.');
      const payload = {
        legalBusinessName: String(form.get('legalBusinessName') || ''),
        cacRegistrationNumber: String(form.get('cacRegistrationNumber') || ''),
        businessAddress: String(form.get('businessAddress') || ''),
        documentPath: uploadedDataPath(uploadData),
      };
      const response = await fetch('/api/vendors/business-verification', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Business verification could not be submitted.');
      setMessage(data.message || 'Your CAC evidence has been submitted for manual review.');
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit business verification.');
    } finally { setBusy(false); }
  }

  function uploadedDataPath(data: { path?: string }) {
    if (!data.path) throw new Error('The uploaded document reference was not returned.');
    return data.path;
  }

  return <section className="business-verification-card">
    <div className="business-verification-heading">
      <div><p className="eyebrow">CAC BUSINESS VERIFICATION</p><h2>Verify your registered business</h2><p>Upload your CAC certificate or business registration evidence. NexaMarket administrators will cross-check the details against official CAC records.</p></div>
      <span className={'business-verification-status status-' + status.toLowerCase().replaceAll('_','-')}>{status.replaceAll('_',' ')}</span>
    </div>
    {verification?.reviewNote && <p className="business-review-note"><strong>Review note:</strong> {verification.reviewNote}</p>}
    {status === 'PENDING' && <p className="muted">Your evidence was submitted {verification?.submittedAt ? new Date(verification.submittedAt).toLocaleDateString('en-NG') : ''} and is awaiting manual review.</p>}
    {status === 'VERIFIED' && <p className="success">Your CAC business evidence has been verified. Your seller application can now proceed to its final review.</p>}
    {!emailVerified && <p className="business-verification-warning">Verify your account email address before submitting CAC documents.</p>}
    {!locked && <form className="business-verification-form" onSubmit={submit}>
      <label htmlFor="legalBusinessName">Registered business name</label>
      <input id="legalBusinessName" name="legalBusinessName" required minLength={2} maxLength={160} defaultValue={verification?.legalBusinessName || ''} disabled={!emailVerified || busy} />
      <label htmlFor="cacRegistrationNumber">CAC registration number</label>
      <input id="cacRegistrationNumber" name="cacRegistrationNumber" required minLength={5} maxLength={40} pattern="[A-Za-z0-9/-]+" placeholder="e.g. RC123456" defaultValue={verification?.cacRegistrationNumber || ''} disabled={!emailVerified || busy} />
      <label htmlFor="businessAddress">Registered business address</label>
      <textarea id="businessAddress" name="businessAddress" required minLength={8} maxLength={300} rows={3} defaultValue={verification?.businessAddress || ''} disabled={!emailVerified || busy} />
      <label htmlFor="businessDocument">CAC certificate / business registration document</label>
      <input id="businessDocument" name="document" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" required disabled={!emailVerified || busy} />
      <small>PDF, JPG or PNG · Maximum 5 MB · Stored privately, not publicly accessible.</small>
      <p className="business-document-privacy">By submitting, you consent to authorised NexaMarket reviewers checking this document for seller eligibility. Do not upload BVN, NIN, passwords or personal identity documents.</p>
      {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
      {message && <p className="vendor-message vendor-success" role="status">{message}</p>}
      <button type="submit" disabled={!emailVerified || busy}>{busy ? 'Submitting securely…' : status === 'NOT_SUBMITTED' ? 'Submit business verification' : 'Resubmit corrected documents'}</button>
    </form>}
  </section>;
}
