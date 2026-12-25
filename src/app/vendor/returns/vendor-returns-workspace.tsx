'use client';

import { useCallback, useEffect, useState } from 'react';

type ReturnRecord = {
  id: string; requestType: 'RETURN' | 'EXCHANGE'; status: string; reason: string;
  items: Array<{ orderItemId: string; productName: string; quantity: number }>;
  sellerResponse?: string | null; requestedAt: string;
  order: { orderNumber: string }; vendorOrder: { status: string };
  history: Array<{ id: string; toStatus: string; note?: string | null; actorRole: string; createdAt: string }>;
};
const pretty = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());

export default function VendorReturnsWorkspace() {
  const [items, setItems] = useState<ReturnRecord[]>([]);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState('ALL');
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/vendor/returns', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load return requests.');
      setItems(Array.isArray(data) ? data : []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load return requests.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function update(item: ReturnRecord, status: 'APPROVED' | 'REJECTED' | 'RECEIVED') {
    const responseText = (responses[item.id] || '').trim();
    if (status !== 'RECEIVED' && responseText.length < 3) { setError('Add a short response before approving or rejecting this request.'); return; }
    setBusy(item.id); setError(''); setMessage('');
    try {
      const response = await fetch('/api/vendor/returns/' + encodeURIComponent(item.id), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, ...(responseText ? { response: responseText } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update this request.');
      setResponses(current => ({ ...current, [item.id]: '' }));
      setMessage(`Request ${status.toLowerCase().replaceAll('_', ' ')} successfully.`);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update this request.'); }
    finally { setBusy(''); }
  }

  const visible = items.filter(item => filter === 'ALL' || item.status === filter);
  return <section className="seller-orders-workspace">
    <div className="seller-orders-heading"><div><h2>Customer return requests</h2><p>Only requests for shipments fulfilled by your approved store are shown. All decisions are recorded in the request history.</p></div><button type="button" onClick={() => void load()} disabled={loading}>Refresh</button></div>
    {error && <p className="vendor-message vendor-error" role="alert">{error}</p>}
    {message && <p className="vendor-message vendor-success" role="status">{message}</p>}
    <div className="toolbar" style={{ margin: '12px 0' }}><label>Request status <select value={filter} onChange={event => setFilter(event.target.value)}><option value="ALL">All requests</option>{['REQUESTED','APPROVED','REJECTED','IN_TRANSIT','RECEIVED','EXCHANGE_COMPLETED','CLOSED'].map(status => <option key={status} value={status}>{pretty(status)}</option>)}</select></label></div>
    {loading ? <div className="vendor-empty">Loading returns and exchanges…</div> : visible.length === 0 ? <div className="vendor-empty"><h3>No return requests</h3><p>Customer requests for your delivered shipments will appear here.</p></div> : <div className="seller-order-list">{visible.map(item => <article className="seller-order-card" key={item.id}>
      <div className="seller-order-card-head"><div><span className="eyebrow">{pretty(item.requestType)} · {new Date(item.requestedAt).toLocaleString('en-NG')}</span><h3>{item.order.orderNumber}</h3><p>Seller shipment: {pretty(item.vendorOrder.status)}</p></div><span className={`vendor-status vendor-status-${item.status.toLowerCase()}`}>{pretty(item.status)}</span></div>
      <p><strong>Customer reason</strong><br/>{item.reason}</p>
      <ul>{item.items.map(line => <li key={line.orderItemId}>{line.productName} × {line.quantity}</li>)}</ul>
      {item.sellerResponse && <p><strong>Your previous response:</strong> {item.sellerResponse}</p>}
      <details className="seller-order-history"><summary>Audit history ({item.history.length})</summary><ol>{item.history.map(event => <li key={event.id}><strong>{pretty(event.toStatus)}</strong><span>{event.actorRole} · {new Date(event.createdAt).toLocaleString('en-NG')}</span><p>{event.note}</p></li>)}</ol></details>
      {item.status === 'REQUESTED' && <div style={{ display: 'grid', gap: 8, marginTop: 12 }}><label htmlFor={`response-${item.id}`}>Response to customer</label><textarea id={`response-${item.id}`} rows={3} maxLength={1000} value={responses[item.id] || ''} onChange={event => setResponses(current => ({ ...current, [item.id]: event.target.value }))} placeholder="Explain the decision and return instructions."/><div className="action-buttons"><button type="button" disabled={busy === item.id} onClick={() => void update(item, 'APPROVED')}>Approve request</button><button type="button" className="secondary-button" disabled={busy === item.id} onClick={() => void update(item, 'REJECTED')}>Reject request</button></div></div>}
      {item.status === 'IN_TRANSIT' && <button type="button" disabled={busy === item.id} onClick={() => void update(item, 'RECEIVED')}>{busy === item.id ? 'Updating…' : 'Confirm item received'}</button>}
      {['APPROVED','IN_TRANSIT','RECEIVED','EXCHANGE_COMPLETED','CLOSED','REJECTED'].includes(item.status) && <p className="settings-help">Return handling is separate from payment processing. Do not promise a refund until the marketplace completes its separate refund review.</p>}
    </article>)}</div>}
  </section>;
}
