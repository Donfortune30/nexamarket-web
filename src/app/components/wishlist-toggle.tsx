'use client';

import { useEffect, useState } from 'react';

export default function WishlistToggle({ productId }: { productId: string }) {
  const [saved, setSaved] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    fetch(`/api/wishlist/${encodeURIComponent(productId)}`, { cache: 'no-store' })
      .then(async response => {
        if (!active) return;
        if (response.status === 401) { setAuthenticated(false); return; }
        if (!response.ok) throw new Error('Could not check your wishlist.');
        const data = await response.json();
        if (active) { setAuthenticated(true); setSaved(Boolean(data.saved)); }
      })
      .catch(() => { if (active) setAuthenticated(null); });
    return () => { active = false; };
  }, [productId]);

  async function toggle() {
    if (busy) return;
    if (authenticated === false) {
      window.location.assign('/login');
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/wishlist/${encodeURIComponent(productId)}`, {
        method: saved ? 'DELETE' : 'POST',
        headers: saved ? undefined : { 'Content-Type': 'application/json' },
        body: saved ? undefined : JSON.stringify({ productId }),
      });
      const data = await response.json();
      if (response.status === 401) { window.location.assign('/login'); return; }
      if (!response.ok) throw new Error(data.message || 'Unable to update your wishlist.');
      setAuthenticated(true);
      setSaved(Boolean(data.saved));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update your wishlist.');
    } finally {
      setBusy(false);
    }
  }

  return <span className="wishlist-toggle-wrap">
    <button className="wishlist-toggle" type="button" aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={saved} disabled={busy || authenticated === null} onClick={toggle}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
      {busy ? 'Saving…' : saved ? 'Saved' : 'Save'}
    </button>
    {message && <span className="sr-only" role="alert">{message}</span>}
  </span>;
}
