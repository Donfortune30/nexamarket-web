'use client';

import { useState } from 'react';
import { CartProduct, useCart } from './cart-context';

export default function AddToCartButton({ product, disabled = false, quantity = 1 }: { product: CartProduct; disabled?: boolean; quantity?: number }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  function addItem() {
    add(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }
  return <button className="add-to-cart-button" type="button" disabled={disabled || product.stock < 1} onClick={addItem}>
    {product.stock < 1 ? 'Out of stock' : added ? 'Added to cart ✓' : 'Add to cart'}
  </button>;
}
