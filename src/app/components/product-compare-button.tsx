'use client';

import { useState } from 'react';
import { useProductCompare, MAX_COMPARE_PRODUCTS } from './product-compare-context';

export default function ProductCompareButton({ productId }: { productId: string }) {
  const { productIds, hydrated, addProduct, removeProduct } = useProductCompare();
  const [message, setMessage] = useState('');
  const selected = productIds.includes(productId);
  const disabled = !hydrated || (!selected && productIds.length >= MAX_COMPARE_PRODUCTS);

  function toggle() {
    if (selected) {
      removeProduct(productId);
      setMessage('Removed from comparison');
      return;
    }
    if (disabled) {
      setMessage('Compare up to 4 products at a time');
      return;
    }
    addProduct(productId);
    setMessage('Added to comparison');
  }

  return <span className="product-compare-control">
    <button type="button" className={selected ? 'compare-button is-selected' : 'compare-button'} onClick={toggle} aria-pressed={selected} disabled={disabled}>
      {selected ? 'Added to compare' : 'Compare'}
    </button>
    {(message || disabled) && <span className="compare-button-message" role="status">{message || 'Compare up to 4 products at a time'}</span>}
  </span>;
}
