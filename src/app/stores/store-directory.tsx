'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';

type Store = {
  id: string; name: string; slug: string; description?: string | null;
  businessType: string; _count: { products: number };
};
type Result = { items: Store[]; page: number; pages: number; total: number };

export default function StoreDirectory() {
  const [stores, setStores] = useState<Store[]>([]);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError('');
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (submittedQuery) params.set('q', submittedQuery);
      try {
        const response = await fetch(`/api/stores?${params.toString()}`, { signal: controller.signal });
        const data: Result & { message?: string } = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load stores.');
        setStores(data.items ?? []); setPages(data.pages ?? 1); setTotal(data.total ?? 0);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Unable to load stores.');
          setStores([]);
        }
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    load();
    return () => controller.abort();
  }, [page, submittedQuery]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPage(1); setSubmittedQuery(query.trim());
  }

  return <section className="store-directory">
    <form className="catalog-search" onSubmit={search}>
      <label className="sr-only field-optional" htmlFor="store-search">Search stores</label>
      <input id="store-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search stores or business types" />
      <button type="submit">Search stores</button>
    </form>
    <p className="catalog-count store-count">{total} verified {total === 1 ? 'store' : 'stores'}</p>
    {error && <p className="catalog-error" role="alert">{error}</p>}
    {loading ? <div className="catalog-state" role="status">Loading stores…</div> : stores.length === 0 ? (
      <div className="catalog-state"><h2>No verified stores yet</h2><p>Approved sellers will appear here when their stores are ready.</p><Link href="/vendor">Become a seller</Link></div>
    ) : <div className="store-grid">
      {stores.map(store => <Link className="store-card" key={store.id} href={`/stores/${store.slug}`}>
        <div className="store-avatar">{store.name.slice(0, 1).toUpperCase()}</div>
        <div><span className="product-category">{store.businessType}</span><h2>{store.name}</h2><p>{store.description || 'Verified NexaMarket seller'}</p><strong>{store._count?.products ?? 0} active products</strong></div>
      </Link>)}
    </div>}
    {!loading && pages > 1 && <div className="catalog-pagination"><button type="button" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>Previous</button><span>Page {page} of {pages}</span><button type="button" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page >= pages}>Next</button></div>}
  </section>;
}
