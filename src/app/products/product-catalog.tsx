'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import WishlistToggle from '../components/wishlist-toggle';
import AddToCartButton from '../components/add-to-cart-button';

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;
  stock: number;
  images: string[];
  vendor: { name: string; slug: string };
  category?: { name: string; slug: string } | null;
};
type Result = { items: Product[]; page: number; pages: number; total: number };

const money = (value: string | number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 2,
}).format(Number(value));

export default function ProductCatalog() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(data => {
      if (Array.isArray(data)) setCategories(data);
    }).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page: String(page), limit: '20', sort });
      if (submittedQuery) params.set('q', submittedQuery);
      if (category) params.set('category', category);
      try {
        const response = await fetch(`/api/products?${params.toString()}`, { signal: controller.signal });
        const data: Result & { message?: string } = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load products.');
        setProducts(data.items ?? []);
        setPages(data.pages ?? 1);
        setTotal(data.total ?? 0);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Unable to load products.');
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [page, submittedQuery, category, sort]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSubmittedQuery(query.trim());
  }

  return <section className="catalog-content">
    <form className="catalog-search" onSubmit={search}>
      <label className="sr-only" htmlFor="product-search">Search products and stores</label>
      <input id="product-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, brands or stores" />
      <button type="submit">Search</button>
    </form>

    <div className="catalog-controls">
      <label>Category
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">All categories</option>
          {categories.map(item => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      <label>Sort by
        <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </label>
      <span className="catalog-count">{total} {total === 1 ? 'product' : 'products'}</span>
    </div>

    {error && <p className="catalog-error" role="alert">{error}</p>}
    {loading ? <div className="catalog-state" role="status">Loading products…</div> : products.length === 0 ? (
      <div className="catalog-state"><h2>No products found</h2><p>Try another search or category. New stores and products are being added.</p></div>
    ) : (
      <div className="product-grid">
        {products.map(product => <article className="product-card" key={product.id}>
          <Link className="product-card-main" href={`/products/${product.id}`}>
            <div className="product-image">
              {product.images?.[0] ? <img src={product.images[0]} alt={product.name} loading="lazy" /> : <span>Product image</span>}
            </div>
            <div className="product-card-body">
              {product.category && <span className="product-category">{product.category.name}</span>}
              <h2>{product.name}</h2>
              <p className="product-store">{product.vendor?.name}</p>
              <strong className="product-price">{money(product.price)}</strong>
              <span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
            </div>
          </Link>
          <div className="product-card-actions"><AddToCartButton product={{ id: product.id, name: product.name, price: Number(product.price), stock: product.stock, image: product.images?.[0] ?? null, vendorName: product.vendor?.name ?? "Marketplace seller", vendorSlug: product.vendor?.slug ?? "" }} /><WishlistToggle productId={product.id} /></div>
        </article>)}
      </div>
    )}

    {!loading && pages > 1 && <div className="catalog-pagination">
      <button type="button" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>Previous</button>
      <span>Page {page} of {pages}</span>
      <button type="button" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page >= pages}>Next</button>
    </div>}
  </section>;
}
