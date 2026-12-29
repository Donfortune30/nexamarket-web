'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart, type CartProduct } from './cart-context';
import MoneyDisplay from './money-display';

export default function ProductPurchasePanel({ product, images }: { product: CartProduct; images: string[] }) {
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const router = useRouter();
  const gallery = images.length ? images : [];
  const safeQuantity = Math.max(1, Math.min(product.stock, quantity));

  function addItem(goToCheckout = false) {
    if (product.stock < 1) return;
    add(product, safeQuantity);
    setAdded(true);
    if (goToCheckout) router.push('/checkout');
    else window.setTimeout(() => setAdded(false), 1800);
  }

  return <div className="nexa-product-commerce">
    <section className="nexa-product-gallery" aria-label="Product images">
      <div className="nexa-product-main-image">
        {gallery[activeImage]
          ? <Image src={gallery[activeImage]} alt={product.name} width={800} height={800} unoptimized />
          : <span>Product image</span>}
        <span className="nexa-gallery-count">{gallery.length ? activeImage + 1 : 0}/{gallery.length}</span>
      </div>
      {gallery.length > 1 && <div className="nexa-product-thumbnails" aria-label="Choose product image">
        {gallery.map((image, index) => <button type="button" key={image + index} className={activeImage === index ? 'is-active' : ''} onClick={() => setActiveImage(index)} aria-label={`View product image ${index + 1}`} aria-pressed={activeImage === index}>
          <Image src={image} alt="" width={96} height={96} loading="lazy" unoptimized />
        </button>)}
      </div>}
    </section>
    <section className="nexa-purchase-panel" aria-label="Purchase options">
      <div className="nexa-product-stock-row">
        <span className={product.stock > 0 ? 'nexa-stock-available' : 'nexa-stock-unavailable'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
        <span>{product.stock > 0 ? `${product.stock} available` : 'Currently unavailable'}</span>
      </div>
      <div className="nexa-product-price-row"><strong><MoneyDisplay amount={product.price} /></strong><span>Price</span></div>
      <div className="nexa-purchase-divider" />
      <label className="nexa-quantity-label" htmlFor="product-quantity">Quantity</label>
      <div className="nexa-quantity-control">
        <button type="button" aria-label="Decrease quantity" disabled={safeQuantity <= 1} onClick={() => setQuantity(value => Math.max(1, value - 1))}>−</button>
        <output id="product-quantity" aria-live="polite">{safeQuantity}</output>
        <button type="button" aria-label="Increase quantity" disabled={safeQuantity >= product.stock} onClick={() => setQuantity(value => Math.min(product.stock, value + 1))}>+</button>
      </div>
      <div className="nexa-product-assurance">
        <div><span aria-hidden="true">▣</span><p><strong>Delivery information</strong><small>Available shipping options and delivery estimates are shown at checkout.</small></p></div>
        <div><span aria-hidden="true">✓</span><p><strong>Secure checkout</strong><small>Complete payment through NexaMarket’s available checkout methods.</small></p></div>
        <div><span aria-hidden="true">↻</span><p><strong>Order support</strong><small>Get help with your order through NexaMarket Support.</small></p></div>
      </div>
      <div className="nexa-purchase-actions">
        <button type="button" className="nexa-buy-now" disabled={product.stock < 1} onClick={() => addItem(true)}>Buy now</button>
        <button type="button" className="nexa-add-cart" disabled={product.stock < 1} onClick={() => addItem(false)}>{added ? 'Added to cart ✓' : 'Add to cart'}</button>
      </div>
    </section>
  </div>;
}
