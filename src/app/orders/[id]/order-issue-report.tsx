'use client';

import { useCallback, useEffect, useState } from 'react';

type OrderCase = {
  id: string;
  caseType: string;
  status: string;
  priority: string;
  summary: string;
  resolution?: string | null;
  createdAt: string;
  updatedAt: string;
};

const pretty = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\\b\\w/g, letter => letter.toUpperCase());

export default function OrderIssueReport({ orderId, orderStatus }: { orderId: string; orderStatus: string }) {
  const [cases, setCases] = useState<OrderCase[]>([]);
  const [caseType, setCaseType] = useState<'CUSTOMER_DISPUTE' | 'DELIVERY_EXCEPTION'>('CUSTOMER_DISPUTE');
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/cases`, { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load order issues.');
      setCases(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load order issues.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { void load(); }, [load]);

  async function submit() {
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/cases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ caseType, summary: summary.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit your order issue.');
      setCases(current => [data, ...current.filter(item => item.id !== data.id)]);
      setSummary('');
      setMessage('Your issue has been sent to the marketplace team. You can follow its status here.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your order issue.');
    } finally {
      setSubmitting(false);
    }
  }

  const canReport = orderStatus !== 'CANCELLED' && orderStatus !== 'REFUNDED';
  return <section className="order-detail-card" style={{ marginTop: 16, display: 'grid', gap: 12 }}>
    <div><h2>Order issue & dispute support</h2><p style={{ margin: '6px 0 0', color: '#64748b', fontSize: 12, lineHeight: 1.6 }}>Report a missing, damaged, incorrect or delayed delivery. The marketplace Admin team will review your report.</p></div>
    {loading ? <p role="status" style={{ fontSize: 12, color: '#64748b' }}>Loading order support…</p> : cases.length > 0 && <div style={{ display: 'grid', gap: 9 }}>
      {cases.map(item => <article key={item.id} style={{ border: '1px solid #dbe5ef', borderRadius: 10, padding: 12, background: '#f8fafc', display: 'grid', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><strong style={{ fontSize: 12 }}>{pretty(item.caseType)}</strong><span style={{ fontSize: 11, fontWeight: 800, color: item.status === 'RESOLVED' || item.status === 'CLOSED' ? '#087f68' : '#9a6700' }}>{pretty(item.status)}</span></div>
        <p style={{ margin: 0, fontSize: 12, color: '#475569' }}>{item.summary}</p>
        {item.resolution && <p style={{ margin: 0, fontSize: 12, color: '#087f68' }}>Marketplace resolution: {item.resolution}</p>}
        <span style={{ fontSize: 10, color: '#718096' }}>Submitted {new Date(item.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</span>
      </article>)}
    </div>}
    {canReport && !cases.some(item => item.status === 'OPEN' || item.status === 'IN_REVIEW') && <div style={{ display: 'grid', gap: 8 }}>
      <label htmlFor="order-issue-type" style={{ fontSize: 12, fontWeight: 750 }}>What do you need help with?</label>
      <select id="order-issue-type" value={caseType} onChange={event => setCaseType(event.target.value as typeof caseType)} style={{ minHeight: 42, padding: 10, border: '1px solid #cbd5e1', borderRadius: 9, background: '#fff', color: '#172033' }}>
        <option value="CUSTOMER_DISPUTE">Missing, damaged or incorrect item</option>
        <option value="DELIVERY_EXCEPTION">Late or failed delivery</option>
      </select>
      <label htmlFor="order-issue-summary" style={{ fontSize: 12, fontWeight: 750 }}>Describe the issue</label>
      <textarea id="order-issue-summary" value={summary} onChange={event => setSummary(event.target.value.slice(0, 1000))} rows={4} maxLength={1000} placeholder="Tell us what happened (at least 8 characters)." style={{ width: '100%', boxSizing: 'border-box', padding: 12, border: '1px solid #cbd5e1', borderRadius: 9, font: 'inherit', fontSize: 13 }} />
      <span style={{ fontSize: 11, color: '#718096' }}>{summary.trim().length}/1000 characters</span>
      <button type="button" className="checkout-submit" disabled={submitting || summary.trim().length < 8} onClick={submit}>{submitting ? 'Sending report…' : 'Submit order issue'}</button>
    </div>}
    {!canReport && <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Issue reporting is unavailable for cancelled or refunded orders. Contact marketplace support if you need further help.</p>}
    {error && <p role="alert" style={{ margin: 0, color: '#b42318', fontSize: 12 }}>{error}</p>}
    {message && <p role="status" style={{ margin: 0, color: '#087f68', fontSize: 12 }}>{message}</p>}
  </section>;
}
