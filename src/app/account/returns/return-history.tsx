'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type ReturnRecord = {
  id: string; orderId: string; vendorOrderId: string; requestType: 'RETURN' | 'EXCHANGE';
  status: string; reason: string; items: Array<{ orderItemId: string; productName: string; quantity: number }>;
  sellerResponse?: string | null; resolutionNote?: string | null; requestedAt: string;
  order: { orderNumber: string }; vendorOrder: { status: string; vendor: { name: string } };
  history: Array<{ id: string; toStatus: string; note?: string | null; createdAt: string }>;
};
const pretty = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());

export default function CustomerReturnHistory() {
  const [items, setItems] = useState<ReturnRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/orders/returns', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load return history.');
      setItems(Array.isArray(data) ? data : []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load return history.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  if (loading) return <p role="status">Loading return and exchange requests…</p>;
  if (error) return <p role="alert" style={{ color: '#b42318' }}>{error}</p>;
  if (!items.length) return <div className="vendor-empty"><h3>No return or exchange requests yet</h3><p>When a seller marks an order as delivered, open its order details to submit a request.</p><Link className="button" href="/orders">View my orders</Link></div>;
  return <section style={{ display: 'grid', gap: 12 }}>{items.map(item => <article key={item.id} className="seller-order-card">
    <div className="seller-order-card-head"><div><span className="eyebrow">{pretty(item.requestType)} · {new Date(item.requestedAt).toLocaleString('en-NG')}</span><h3>{item.order.orderNumber}</h3><p>{item.vendorOrder.vendor.name}</p></div><span className="order-status">{pretty(item.status)}</span></div>
    <p><strong>Reason:</strong> {item.reason}</p><ul>{item.items.map(line => <li key={line.orderItemId}>{line.productName} × {line.quantity}</li>)}</ul>
    {item.sellerResponse && <p><strong>Seller response:</strong> {item.sellerResponse}</p>}
    {item.resolutionNote && <p><strong>Marketplace update:</strong> {item.resolutionNote}</p>}
    <details><summary>Audit history ({item.history.length})</summary><ol>{item.history.map(event => <li key={event.id}><strong>{pretty(event.toStatus)}</strong> · {new Date(event.createdAt).toLocaleString('en-NG')}<p>{event.note}</p></li>)}</ol></details>
    <Link href={`/orders/${encodeURIComponent(item.orderId)}`}>Open order details →</Link>
  </article>)}</section>;
}
