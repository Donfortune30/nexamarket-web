'use client';

import Link from 'next/link';
import { useProductCompare } from './product-compare-context';

export default function ProductCompareTray() {
  const { productIds, hydrated, clearProducts } = useProductCompare();
  if (!hydrated || productIds.length === 0) return null;

  return <aside className="product-compare-tray" aria-label="Product comparison">
    <span>{productIds.length} of 4 products selected</span>
    <Link href="/compare" className="button">Compare products</Link>
    <button type="button" className="compare-clear-button" onClick={clearProducts}>Clear</button>
  </aside>;
}
