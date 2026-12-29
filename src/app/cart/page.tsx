'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '../components/cart-context';
import MoneyDisplay from '../components/money-display';
import { useMarketplacePreferences } from '../components/marketplace-preferences';


export default function CartPage() {
  const { t } = useMarketplacePreferences();
  const { items, ready, count, setQuantity, remove, clear } = useCart();
  const subtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  if (!ready) return <main className="cart-page"><p role="status">Loading your cart…</p></main>;

  return <main className="cart-page">
    <header className="cart-heading">
      <div><Link href="/products" className="cart-back-link">← {t('continueShopping')}</Link><p className="eyebrow">YOUR SHOPPING BAG</p><h1>{t('yourCart')}</h1><p>{count} {count === 1 ? 'item' : 'items'} ready for review.</p></div>
      {items.length > 0 && <button className="cart-clear" type="button" onClick={clear}>Clear cart</button>}
    </header>

    {items.length === 0 ? <section className="cart-empty">
      <div className="cart-empty-icon" aria-hidden="true">🛍️</div>
      <h2>{t('emptyCart')}</h2><p>Browse the marketplace and add products you would like to buy.</p>
      <Link className="button" href="/products">Explore products</Link>
    </section> : <div className="cart-layout">
      <section className="cart-lines" aria-label="Cart items">
        {items.map(({ product, quantity }) => <article className="cart-line" key={product.id}>
          <Link href={`/products/${encodeURIComponent(product.id)}`} className="cart-line-image">
            {product.image ? <Image src={product.image} alt={product.name} width={256} height={256} unoptimized /> : <span>Product image</span>}
          </Link>
          <div className="cart-line-info">
            <Link href={`/products/${encodeURIComponent(product.id)}`} className="cart-line-name">{product.name}</Link>
            <span className="cart-line-vendor">Sold by {product.vendorName}</span>
            <strong><MoneyDisplay amount={product.price} /></strong>
            <div className="cart-line-controls">
              <label className="field-required" htmlFor={`quantity-${product.id}`}>Quantity</label>
              <input id={`quantity-${product.id}`} aria-label={`Quantity for ${product.name}`} type="number" required min="1" max={Math.max(1, product.stock)} step="1" value={quantity} disabled={product.stock < 1} onChange={event => setQuantity(product.id, Number(event.target.value))} />
              <button type="button" onClick={() => remove(product.id)}>Remove</button>
            </div>
            {product.stock < 1 ? <p className="cart-stock-warning">This product is currently out of stock. Remove it before checkout.</p> : quantity > product.stock ? <p className="cart-stock-warning">Only {product.stock} currently available. Update quantity before checkout.</p> : null}
          </div>
          <strong className="cart-line-total"><MoneyDisplay amount={product.price * quantity} /></strong>
        </article>)}
      </section>

      <aside className="cart-summary">
        <h2>{t('orderSummary')}</h2>
        <div><span>{t('subtotal')}</span><strong><MoneyDisplay amount={subtotal} /></strong></div>
        <div><span>{t('delivery')}</span><span>Calculated at checkout</span></div>
        <div className="cart-summary-total"><span>{t('estimatedTotal')}</span><strong><MoneyDisplay amount={subtotal} /></strong></div>
        <Link href="/checkout" className="cart-checkout-link" aria-disabled={items.some(line => line.product.stock < line.quantity || line.product.stock < 1)}>Proceed to Checkout</Link>
        <p>Your order request will validate current prices and stock. Payment and delivery charges are not collected or calculated yet. Your cart syncs to your account when you sign in; otherwise it stays on this device.</p>
        <Link href="/products" className="cart-continue-link">Continue shopping</Link>
      </aside>
    </div>}
  </main>;
}
