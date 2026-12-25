'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';

type Item = { id: string; quantity: number; product: { name: string } };
type ReturnRecord = {
  id: string;
  vendorOrderId: string;
  requestType: 'RETURN' | 'EXCHANGE';
  status: string;
  reason: string;
  items: Array<{ orderItemId: string; productName: string; quantity: number }>;
  sellerResponse?: string | null;
  resolutionNote?: string | null;
  requestedAt: string;
  history: Array<{ id: string; fromStatus: string | null; toStatus: string; note?: string | null; actorRole: string; createdAt: string }>;
};

const pretty = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());

export default function ReturnRequestPanel({ orderId, vendorOrderId, vendorName, delivered, items }: {
  orderId: string; vendorOrderId: string; vendorName: string; delivered: boolean; items: Item[];
}) {
  const [requests, setRequests] = useState<ReturnRecord[]>([]);
  const [requestType, setRequestType] = useState<'RETURN' | 'EXCHANGE'>('RETURN');
  const [reason, setReason] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/orders/returns', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load return history.');
      setRequests((Array.isArray(data) ? data : []).filter((item: ReturnRecord) => item.vendorOrderId === vendorOrderId));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load return history.');
    } finally { setLoading(false); }
  }, [vendorOrderId]);

  useEffect(() => { void load(); }, [load]);

  const activeRequest = requests.find(item => !['REJECTED', 'CLOSED', 'EXCHANGE_COMPLETED'].includes(item.status));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const selected = items.filter(item => (quantities[item.id] || 0) > 0)
      .map(item => ({ orderItemId: item.id, quantity: quantities[item.id] }));
    if (selected.length === 0) { setError('Select at least one item and quantity.'); return; }
    if (reason.trim().length < 8) { setError('Explain the reason in at least 8 characters.'); return; }
    setBusy('submit'); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/vendor-orders/${encodeURIComponent(vendorOrderId)}/returns`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestType, reason: reason.trim(), items: selected }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to submit your request.');
      setReason(''); setQuantities({});
      setMessage('Your request has been sent to the seller and marketplace team.');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to submit your request.'); }
    finally { setBusy(''); }
  }

  async function dispatch(item: ReturnRecord) {
    setBusy(item.id); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/orders/returns/${encodeURIComponent(item.id)}/dispatch`, { method: 'PATCH' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update dispatch status.');
      setMessage('The seller has been notified that the item is on its way.');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update dispatch status.'); }
    finally { setBusy(''); }
  }

  if (!delivered) return null;

  return <section aria-label={`Returns and exchanges for ${vendorName}`} style={{ marginTop: 12, padding: 14, border: '1px solid #dbe5ef', borderRadius: 12, background: '#fbfdff', display: 'grid', gap: 10 }}>
    <div><strong style={{ color: '#172033', fontSize: 14 }}>Returns &amp; exchanges</strong><p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12, lineHeight: 1.5 }}>Request a return or exchange for delivered items from this seller. The seller and marketplace team will review your request.</p></div>
    {error && <p role="alert" style={{ margin: 0, color: '#b42318', fontSize: 12 }}>{error}</p>}
    {message && <p role="status" style={{ margin: 0, color: '#087f68', fontSize: 12 }}>{message}</p>}
    {loading ? <p style={{ margin: 0, color: '#64748b', fontSize: 12 }}>Loading return history…</p> : activeRequest ? <article style={{ padding: 12, borderRadius: 9, background: '#fff', border: '1px solid #e2e8f0', display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><strong style={{ fontSize: 13 }}>{pretty(activeRequest.requestType)} request</strong><span className="order-status">{pretty(activeRequest.status)}</span></div>
      <p style={{ margin: 0, color: '#475569', fontSize: 12 }}>{activeRequest.reason}</p>
      <ul style={{ margin: 0, paddingLeft: 18, color: '#475569', fontSize: 12 }}>{activeRequest.items.map(item => <li key={item.orderItemId}>{item.productName} × {item.quantity}</li>)}</ul>
      {activeRequest.sellerResponse && <p style={{ margin: 0, color: '#475569', fontSize: 12 }}><strong>Seller response:</strong> {activeRequest.sellerResponse}</p>}
      {activeRequest.resolutionNote && <p style={{ margin: 0, color: '#475569', fontSize: 12 }}><strong>Marketplace update:</strong> {activeRequest.resolutionNote}</p>}
      <details><summary style={{ cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>Request history ({activeRequest.history.length})</summary><ol style={{ display: 'grid', gap: 7, paddingLeft: 18 }}>{activeRequest.history.map(event => <li key={event.id} style={{ color: '#475569', fontSize: 11 }}><strong>{pretty(event.toStatus)}</strong> · {new Date(event.createdAt).toLocaleString('en-NG')}<div>{event.note}</div></li>)}</ol></details>
      {activeRequest.status === 'APPROVED' && <button type="button" disabled={busy === activeRequest.id} onClick={() => void dispatch(activeRequest)} style={{ justifySelf: 'start', border: 0, borderRadius: 8, padding: '10px 14px', background: '#3159a5', color: '#fff', fontWeight: 800 }}>{busy === activeRequest.id ? 'Updating…' : 'I have dispatched the item'}</button>}
      <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>Refunds, if approved, are handled separately after return review. Submitting this request does not initiate a refund or payment.</p>
    </article> : <form onSubmit={submit} style={{ display: 'grid', gap: 10 }}>
      <label style={{ display: 'grid', gap: 5, color: '#334155', fontSize: 12, fontWeight: 700 }}>Request type<select value={requestType} onChange={event => setRequestType(event.target.value as 'RETURN' | 'EXCHANGE')} style={{ minHeight: 40, border: '1px solid #cbd5e1', borderRadius: 8, padding: 8, background: '#fff', color: '#172033' }}><option value="RETURN">Return item</option><option value="EXCHANGE">Exchange item</option></select></label>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 8 }}><legend style={{ color: '#334155', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Select items and quantities</legend>{items.map(item => <label key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, color: '#334155', fontSize: 12 }}><span>{item.product.name} · purchased {item.quantity}</span><input aria-label={`Quantity of ${item.product.name} to return`} type="number" min="0" max={item.quantity} value={quantities[item.id] || 0} onChange={event => setQuantities(current => ({ ...current, [item.id]: Math.max(0, Math.min(item.quantity, Number(event.target.value) || 0)) }))} style={{ width: 72, minHeight: 36, border: '1px solid #cbd5e1', borderRadius: 7, padding: 6 }} /></label>)}</fieldset>
      <label style={{ display: 'grid', gap: 5, color: '#334155', fontSize: 12, fontWeight: 700 }}>Reason for {requestType.toLowerCase()}<textarea rows={3} minLength={8} maxLength={1000} required value={reason} onChange={event => setReason(event.target.value)} placeholder="Describe the issue and what outcome you need." style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 9, resize: 'vertical' }} /></label>
      <button type="submit" disabled={busy === 'submit'} style={{ justifySelf: 'start', border: 0, borderRadius: 8, padding: '11px 15px', background: '#3159a5', color: '#fff', fontWeight: 800 }}>{busy === 'submit' ? 'Submitting…' : `Submit ${requestType.toLowerCase()} request`}</button>
      <p style={{ margin: 0, color: '#64748b', fontSize: 11 }}>Submitting a return or exchange request does not automatically approve it, issue a refund, or move money.</p>
    </form>}
  </section>;
}
