'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type Props = { email: string };

export default function VendorApplicationForm({ email }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      storeName: String(form.get('storeName') || ''),
      description: String(form.get('description') || ''),
      businessType: String(form.get('businessType') || ''),
      businessAddress: String(form.get('businessAddress') || ''),
      contactPhone: String(form.get('contactPhone') || ''),
      contactEmail: String(form.get('contactEmail') || ''),
      acceptTerms: form.get('acceptTerms') === 'on',
    };

    try {
      const response = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Unable to submit your application.');
      setSuccess('Your application has been submitted. You can check its review status here.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return <section className="vendor-form-panel">
    <div className="vendor-form-heading"><p className="auth-form-audience">Vendor application form</p><h2>Vendor application</h2><p>Fields marked with a red * are required. Fields marked Optional can be left blank.</p></div>
    <form className="vendor-form" onSubmit={submit}>
      <label className="field-required" htmlFor="storeName">Store name</label>
      <input id="storeName" name="storeName" required minLength={2} maxLength={100} placeholder="e.g. Ada's Home Store" />
      <label className="field-required" htmlFor="businessType">Business type</label>
      <input id="businessType" name="businessType" required minLength={2} maxLength={60} placeholder="e.g. Fashion, electronics, groceries" />
      <label className="field-optional" htmlFor="description">About your store</label>
      <textarea id="description" name="description" rows={3} maxLength={1000} placeholder="What products do you plan to sell?" />
      <label className="field-required" htmlFor="businessAddress">Business address</label>
      <textarea id="businessAddress" name="businessAddress" rows={3} required minLength={8} maxLength={300} placeholder="Street, area, city and state" />
      <label className="field-required" htmlFor="contactPhone">Business phone number</label>
      <input id="contactPhone" name="contactPhone" type="tel" required minLength={8} maxLength={20} placeholder="+234..." />
      <label className="field-required" htmlFor="contactEmail">Business email</label>
      <input id="contactEmail" name="contactEmail" type="email" required maxLength={254} defaultValue={email} />
      <label className="vendor-terms field-required"><input type="checkbox" name="acceptTerms" required /> <span>I confirm these details are accurate and agree to the vendor application terms.</span></label>
      {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
      {success && <p className="vendor-message vendor-success" role="status">{success}</p>}
      <button type="submit" disabled={submitting}>{submitting ? 'Submitting application…' : 'Submit application'}</button>
      <p className="vendor-form-note">Your store will remain pending until it has been reviewed. Submitting this form does not automatically activate seller access.</p>
    </form>
  </section>;
}
