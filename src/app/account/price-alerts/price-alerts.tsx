'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type AlertItem = {
  id: string;
  targetPrice: string | number | null;
  lastNotifiedPrice: string | number | null;
  updatedAt: string;
  product: {
    id: string; name: string; slug: string; price: string | number;
    currentPrice: string | number; promotionPrice?: string | number | null;
    images: string[]; stock: number; currency: string;
    vendor: { name: string; slug: string };
  };
};

const money = (value: string | number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 2,
}).format(Number(value));

export default function CustomerPriceAlerts() {
  const [items, setItems] = useState<AlertItem[]>([]);
  const [targets, setTargets] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/price-alerts', { cache: 'no-store' });
      const data = await response.json();
      if (response.status === 401) { window.location.assign('/login'); return; }
      if (!response.ok) throw new Error(data.message || 'Unable to load your price alerts.');
      const alerts: AlertItem[] = Array.isArray(data) ? data : data.items ?? [];
      setItems(alerts);
      setTargets(Object.fromEntries(alerts.map(item => [item.product.id, item.targetPrice == null ? '' : String(item.targetPrice)])));
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load your price alerts.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function update(productId: string) {
    setBusy(productId); setError(''); setNotice('');
    try {
      const raw = targets[productId]?.trim() ?? '';
      const response = await fetch(`/api/price-alerts/${encodeURIComponent(productId)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetPrice: raw === '' ? null : Number(raw) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update this alert.');
      setEditing(null); setNotice('Your price alert has been updated.'); await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update this alert.'); }
    finally { setBusy(''); }
  }

  async function cancel(productId: string) {
    if (!window.confirm('Cancel this price alert?')) return;
    setBusy(productId); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/price-alerts/${encodeURIComponent(productId)}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to cancel this alert.');
      setItems(current => current.filter(item => item.product.id !== productId));
      setNotice('Price alert cancelled.');
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to cancel this alert.'); }
    finally { setBusy(''); }
  }

  if (loading) return <div className="catalog-state" role="status">Loading your price alerts…</div>;
  if (error && items.length === 0) return <div className="catalog-state" role="alert"><p>{error}</p><button className="button" onClick={() => void load()}>Try again</button></div>;
  if (!items.length) return <div className="catalog-state"><h2>No active price alerts</h2><p>Open a product or save it to your wishlist, then choose “Alert me when the price drops”. Your active alerts will appear here.</p><Link className="button" href="/products">Explore products</Link></div>;

  return <div className="customer-price-alerts">
    {error && <p className="catalog-error" role="alert">{error}</p>}
    {notice && <p className="success" role="status">{notice}</p>}
    <div className="price-alert-list">
      {items.map(item => {
        const p = item.product;
        const isEditing = editing === p.id;
        return <article className="price-alert-card" key={item.id}>
          <Link className="price-alert-image" href={`/products/${p.id}`}>
            {p.images?.[0] ? <Image src={p.images[0]} alt={p.name} width={240} height={240} loading="lazy" unoptimized /> : <span>Product image</span>}
          </Link>
          <div className="price-alert-info">
            <span className="product-category">{p.vendor?.name ?? 'NexaMarket seller'}</span>
            <h2><Link href={`/products/${p.id}`}>{p.name}</Link></h2>
            <p className="price-alert-current">Current price <strong>{money(p.currentPrice)}</strong></p>
            {item.lastNotifiedPrice != null && <p className="muted">Last notified at {money(item.lastNotifiedPrice)}</p>}
            {isEditing ? <div className="price-alert-edit">
              <label htmlFor={`target-${p.id}`}>Notify me when price reaches (₦)</label>
              <input id={`target-${p.id}`} type="number" min="1" step="0.01" placeholder="Any price drop" value={targets[p.id] ?? ''} onChange={event => setTargets(current => ({ ...current, [p.id]: event.target.value }))} />
              <small>Leave blank to be notified about any qualifying price drop.</small>
              <div className="price-alert-buttons"><button className="button" disabled={busy === p.id} onClick={() => void update(p.id)}>{busy === p.id ? 'Saving…' : 'Save target'}</button><button className="price-alert-secondary" onClick={() => setEditing(null)}>Cancel edit</button></div>
            </div> : <p className="price-alert-target">Target price: <strong>{item.targetPrice == null ? 'Any price drop' : money(item.targetPrice)}</strong></p>}
            <div className="price-alert-actions">
              {!isEditing && <button className="price-alert-secondary" onClick={() => setEditing(p.id)}>Edit target</button>}
              <Link className="text-link" href={`/products/${p.id}`}>View product</Link>
              <button className="price-alert-remove" disabled={busy === p.id} onClick={() => void cancel(p.id)}>{busy === p.id ? 'Please wait…' : 'Cancel alert'}</button>
            </div>
          </div>
        </article>;
      })}
    </div>
  </div>;
}
