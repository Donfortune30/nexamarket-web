'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

export default function BackInStockButton({ productId }: { productId: string }) {
  const [subscribed, setSubscribed] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/back-in-stock`, { cache: 'no-store' });
      if (response.status === 401) { setNeedsLogin(true); return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load restock alert status.');
      setSubscribed(Boolean(data.subscribed));
      setNeedsLogin(false);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load restock alert status.'); }
    finally { setLoading(false); }
  }, [productId]);

  useEffect(() => { void load(); }, [load]);

  async function toggle() {
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/products/${encodeURIComponent(productId)}/back-in-stock`, {
        method: subscribed ? 'DELETE' : 'POST',
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to update your restock alert.');
      setSubscribed(Boolean(data.subscribed));
      setMessage(data.inStock ? 'This product is available now.' : data.subscribed ? 'We will notify you when this product is available again.' : 'Restock alert cancelled.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update your restock alert.'); }
    finally { setBusy(false); }
  }

  if (needsLogin) return <div style={{ display: 'grid', gap: 5 }}><Link className="button" href={`/login?redirect=${encodeURIComponent(`/products/${productId}`)}`}>Sign in for restock alert</Link><small className="muted">Sign in to receive an in-app notification when this item returns.</small></div>;
  return <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
    <button type="button" className="button" disabled={loading || busy} onClick={() => void toggle()}>{loading ? 'Checking alert…' : busy ? 'Saving…' : subscribed ? 'Cancel restock alert' : 'Notify me when available'}</button>
    {subscribed && <small role="status" className="muted">Restock alert is active for this product.</small>}
    {message && <small role="status" style={{ color: '#087f68' }}>{message}</small>}
    {error && <small role="alert" style={{ color: '#b42318' }}>{error}</small>}
  </div>;
}
