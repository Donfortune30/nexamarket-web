'use client';

import { useState } from 'react';

export default function DeliveryConfirmation({ orderId, vendorOrderId, initialConfirmedAt }: {
  orderId: string;
  vendorOrderId: string;
  initialConfirmedAt: string | null;
}) {
  const [confirmedAt, setConfirmedAt] = useState(initialConfirmedAt);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  if (confirmedAt) return <section role="status" aria-label="Delivery confirmation" style={{ margin: '10px 0', padding: 12, border: '1px solid #b7e4d5', borderRadius: 10, background: '#f0fdf8', display: 'grid', gap: 4 }}>
    <strong style={{ color: '#087f68', fontSize: 13 }}>Delivery confirmed</strong>
    <span style={{ color: '#475569', fontSize: 12 }}>You confirmed receipt on {new Date(confirmedAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}.</span>
  </section>;

  async function confirm() {
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/vendor-orders/${encodeURIComponent(vendorOrderId)}/confirm-delivery`, { method: 'POST' });
      const data = await response.json();
      if (!response.ok || !data.confirmed || typeof data.confirmedAt !== 'string') {
        throw new Error(data.message || 'Unable to confirm delivery. Please refresh and try again.');
      }
      setConfirmedAt(data.confirmedAt);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to confirm delivery.');
    } finally {
      setSubmitting(false);
    }
  }

  return <section aria-label="Confirm delivery" style={{ margin: '10px 0', padding: 12, border: '1px solid #dbe5ef', borderRadius: 10, background: '#f8fafc', display: 'grid', gap: 8 }}>
    <div><strong style={{ fontSize: 13, color: '#172033' }}>Have you received this shipment?</strong><p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12, lineHeight: 1.5 }}>Confirm only after you have received and checked the items. If there is an open order issue, resolve it with marketplace support first.</p></div>
    <button type="button" className="checkout-submit" onClick={confirm} disabled={submitting}>{submitting ? 'Saving confirmation…' : 'Confirm delivery'}</button>
    {error && <p role="alert" style={{ margin: 0, color: '#b42318', fontSize: 12 }}>{error}</p>}
  </section>;
}
