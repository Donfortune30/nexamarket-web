'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../components/cart-context';

const money = (value: number) => new Intl.NumberFormat('en-NG', {
  style: 'currency', currency: 'NGN', maximumFractionDigits: 2,
}).format(value);

export default function CheckoutPage() {
  const router = useRouter();
  const { items, ready, count, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [address, setAddress] = useState({
    fullName: '', phone: '', addressLine1: '', city: '', state: '', country: 'Nigeria',
  });
  const subtotal = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const stockValid = items.every(line => line.product.stock >= line.quantity && line.product.stock > 0);

  function update(field: keyof typeof address, value: string) {
    setAddress(current => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!stockValid) {
      setError('One or more products have changed stock availability. Return to your cart and update the quantities.');
      return;
    }
    const requestKey = idempotencyKey || crypto.randomUUID();
    setIdempotencyKey(requestKey);
    setBusy(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestKey },
        body: JSON.stringify({ shippingAddress: address }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          setError('Please sign in before placing your order.');
        } else {
          setError(typeof data.message === 'string' ? data.message : 'We could not place your order. Please review your cart and try again.');
        }
        return;
      }
      clear();
      router.push(`/orders/${encodeURIComponent(data.id)}`);
    } catch {
      setError('We could not reach the order service. You can retry safely without creating a duplicate order.');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <main className="checkout-page"><p role="status">Preparing checkout…</p></main>;
  if (!items.length) return <main className="checkout-page"><section className="checkout-empty"><h1>Your cart is empty</h1><p>Add products before continuing to checkout.</p><Link className="button" href="/products">Browse products</Link></section></main>;

  return <main className="checkout-page">
    <Link href="/cart" className="cart-back-link">← Back to cart</Link>
    <header className="checkout-heading"><p className="eyebrow">ORDER DETAILS</p><h1>Delivery information</h1><p>Confirm where your order should be delivered.</p></header>
    <div className="checkout-layout">
      <form className="checkout-form" onSubmit={submit}>
        <h2>Delivery address</h2>
        <div className="checkout-fields">
          <label>Full name<input required maxLength={100} autoComplete="name" value={address.fullName} onChange={e=>update('fullName',e.target.value)} /></label>
          <label>Phone number<input required maxLength={30} type="tel" autoComplete="tel" value={address.phone} onChange={e=>update('phone',e.target.value)} /></label>
          <label className="checkout-field-wide">Street address<input required maxLength={200} autoComplete="street-address" value={address.addressLine1} onChange={e=>update('addressLine1',e.target.value)} /></label>
          <label>City<input required maxLength={100} autoComplete="address-level2" value={address.city} onChange={e=>update('city',e.target.value)} /></label>
          <label>State<input required maxLength={100} autoComplete="address-level1" value={address.state} onChange={e=>update('state',e.target.value)} /></label>
          <label>Country<input required maxLength={80} autoComplete="country-name" value={address.country} onChange={e=>update('country',e.target.value)} /></label>
        </div>
        <div className="checkout-notice"><strong>Payment is not collected yet.</strong><span>This step creates your order and seller fulfilment records only. Delivery fees and payment will be added after the relevant services are configured.</span></div>
        {error && <p className="checkout-error" role="alert">{error} {error.includes('sign in') && <Link href="/login">Sign in</Link>}</p>}
        <button className="checkout-submit" type="submit" disabled={busy || !stockValid}>{busy ? 'Submitting request…' : 'Submit order request'}</button>
      </form>
      <aside className="checkout-summary">
        <h2>Order summary</h2>
        <p>{count} {count === 1 ? 'item' : 'items'} from {new Set(items.map(item=>item.product.vendorSlug)).size} seller(s)</p>
        {items.map(({product,quantity})=><div className="checkout-summary-item" key={product.id}><span>{product.name} × {quantity}</span><strong>{money(product.price*quantity)}</strong></div>)}
        <div className="checkout-summary-total"><span>Items subtotal</span><strong>{money(subtotal)}</strong></div>
        <small>Delivery charge: not calculated yet</small>
      </aside>
    </div>
  </main>;
}
