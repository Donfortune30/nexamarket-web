'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import MoneyDisplay from '../components/money-display';
import { useProductCompare } from '../components/product-compare-context';

type ComparedProduct = {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;
  promotionPrice?: string | number | null;
  promotionStartsAt?: string | null;
  promotionEndsAt?: string | null;
  stock: number;
  images?: string[];
  vendor?: { name?: string; slug?: string };
  category?: { name?: string } | null;
  averageRating?: number;
  verifiedReviewCount?: number;
  reviewCount?: number;
};

function isPromotionActive(product: ComparedProduct) {
  const now = Date.now();
  return product.promotionPrice != null
    && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= now)
    && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > now);
}

function currentPrice(product: ComparedProduct) {
  return isPromotionActive(product) ? product.promotionPrice! : product.price;
}

export default function CompareWorkspace() {
  const { productIds, removeProduct, clearProducts, hydrated } = useProductCompare();
  const [products, setProducts] = useState<ComparedProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!hydrated) return;
    if (productIds.length === 0) {
      setProducts([]);
      setError('');
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError('');
    Promise.all(productIds.map(async id => {
      const response = await fetch(`/api/products/${encodeURIComponent(id)}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Some product details could not be loaded. Please retry.');
      return await response.json() as ComparedProduct;
    })).then(items => {
      if (!cancelled) setProducts(items);
    }).catch(error => {
      if (!cancelled) setError(error instanceof Error ? error.message : 'Unable to load comparison products.');
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [productIds, hydrated]);

  if (!hydrated || loading) return <div className="catalog-state" role="status">Loading comparison…</div>;
  if (productIds.length === 0) return <div className="catalog-state"><h2>No products selected</h2><p>Add products from the catalogue to compare their details side by side.</p><Link href="/products" className="button">Browse products</Link></div>;

  return <section className="compare-workspace">
    <div className="compare-workspace-heading">
      <p>{productIds.length} of 4 products selected</p>
      <button type="button" className="compare-clear-button" onClick={clearProducts}>Clear comparison</button>
    </div>
    {error && <p className="catalog-error" role="alert">{error}</p>}
    {!error && products.length > 0 && <div className="compare-table-wrap">
      <table className="compare-table">
        <thead><tr><th scope="col">Compare</th>{products.map(product => <th scope="col" key={product.id}>
          <div className="compare-product-heading">
            <button type="button" className="compare-remove-button" onClick={() => removeProduct(product.id)} aria-label={`Remove ${product.name} from comparison`}>Remove</button>
            <Link href={`/products/${product.id}`}>
              {product.images?.[0] ? <Image src={product.images[0]} alt={product.name} width={240} height={240} loading="lazy" unoptimized /> : <span className="compare-image-placeholder">No image</span>}
              <strong>{product.name}</strong>
            </Link>
          </div>
        </th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">Price</th>{products.map(product => <td key={product.id}><strong><MoneyDisplay amount={currentPrice(product)} /></strong>{isPromotionActive(product) && Number(product.promotionPrice) !== Number(product.price) && <del className="muted"><MoneyDisplay amount={product.price} /></del>}</td>)}</tr>
          <tr><th scope="row">Seller</th>{products.map(product => <td key={product.id}>{product.vendor?.name || 'Marketplace seller'}</td>)}</tr>
          <tr><th scope="row">Category</th>{products.map(product => <td key={product.id}>{product.category?.name || 'Uncategorised'}</td>)}</tr>
          <tr><th scope="row">Availability</th>{products.map(product => <td key={product.id}><span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</span></td>)}</tr>
          <tr><th scope="row">Verified reviews</th>{products.map(product => <td key={product.id}>{product.verifiedReviewCount ?? product.reviewCount ?? 'Not available'}{product.averageRating ? ` · ${Number(product.averageRating).toFixed(1)}/5` : ''}</td>)}</tr>
          <tr><th scope="row">Description</th>{products.map(product => <td key={product.id}>{product.description || 'No description provided.'}</td>)}</tr>
        </tbody>
      </table>
    </div>}
    <div className="compare-workspace-footer"><Link href="/products">Add more products</Link></div>
  </section>;
}
