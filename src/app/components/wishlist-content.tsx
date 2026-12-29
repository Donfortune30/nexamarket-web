'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import AddToCartButton from './add-to-cart-button';
import PriceDropAlertButton from './price-drop-alert-button';

type Product = {
  id: string; name: string; price: string | number; stock: number; images: string[];
  vendor: { name: string; slug?: string }; category?: { name: string } | null;
};
type Saved = { savedAt: string; product: Product };
const money = (value: string | number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 2,
}).format(Number(value));

export default function WishlistContent() {
  const [items, setItems] = useState<Saved[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/wishlist', { cache: 'no-store' });
      const data = await response.json();
      if (response.status === 401) { window.location.assign('/login'); return; }
      if (!response.ok) throw new Error(data.message || 'Unable to load your wishlist.');
      setItems(data.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your wishlist.');
    } finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function remove(productId: string) {
    setRemoving(productId);
    setError('');
    try {
      const response = await fetch(`/api/wishlist/${encodeURIComponent(productId)}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to remove this product.');
      setItems(current => current.filter(item => item.product.id !== productId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove this product.');
    } finally { setRemoving(''); }
  }

  if (loading) return <div className="catalog-state" role="status">Loading your wishlist…</div>;
  if (error && items.length === 0) return <div className="catalog-state" role="alert"><h2>We could not load your wishlist</h2><p>{error}</p><button className="button" onClick={() => void load()}>Try again</button></div>;
  if (items.length === 0) return <div className="catalog-state"><h2>Your wishlist is empty</h2><p>Save products while browsing and they will appear here.</p><Link className="button" href="/products">Explore products</Link></div>;

  return <>
    {error && <p className="catalog-error" role="alert">{error}</p>}
    <div className="wishlist-grid">
      {items.map(({ product }) => <article className="wishlist-card" key={product.id}>
        <Link href={`/products/${product.id}`}>
          <div className="product-image">{product.images?.[0] ? <Image src={product.images[0]} alt={product.name} width={320} height={320} loading="lazy" unoptimized /> : <span>Product image</span>}</div>
          <div className="wishlist-card-body">
            {product.category && <span className="product-category">{product.category.name}</span>}
            <h2>{product.name}</h2>
            <p>{product.vendor.name}</p>
            <strong className="product-price">{money(product.price)}</strong>
            <span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
          </div>
        </Link>
        <div className="wishlist-card-actions">
          <AddToCartButton product={{ id: product.id, name: product.name, price: Number(product.price), stock: product.stock, image: product.images?.[0] ?? null, vendorName: product.vendor.name, vendorSlug: product.vendor.slug ?? '' }} />
          <PriceDropAlertButton productId={product.id} />
          <Link className="text-link" href={`/products/${product.id}`}>View product</Link>
          <button className="wishlist-remove" type="button" disabled={removing === product.id} onClick={() => void remove(product.id)}>{removing === product.id ? 'Removing…' : 'Remove'}</button>
        </div>
      </article>)}
    </div>
  </>;
}
