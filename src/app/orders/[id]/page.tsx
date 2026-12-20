'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type OrderItem = { id: string; quantity: number; unitPrice: string | number; lineTotal: string | number; product: { name: string; images: string[] }; vendor: { name: string } };
type VendorGroup = { id: string; status: string; subtotal: string | number; vendor: { name: string }; items: Array<{ id: string; quantity: number; product: { name: string } }> };
type OrderData = { id: string; orderNumber: string; status: string; subtotal: string | number; deliveryFee: string | number; total: string | number; createdAt: string; shippingAddress: Record<string, string>; items: OrderItem[]; vendorOrders: VendorGroup[]; payment?: { status: string; provider?: string; providerRef?: string | null } | null };
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);
const stages = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
const stageLabels = ['Order received', 'Being prepared', 'Shipped', 'Delivered'];
const pretty = (value: string) => value.toLowerCase().replaceAll('_', ' ').replace(/\\b\\w/g, letter => letter.toUpperCase());

function FulfilmentProgress({ status }: { status: string }) {
  const cancelled = status === 'CANCELLED';
  const current = stages.indexOf(status);
  return <div aria-label={cancelled ? 'Seller fulfilment cancelled' : `Seller fulfilment: ${pretty(status)}`} style={{ display: 'grid', gap: 10, margin: '8px 0 4px' }}>
    {cancelled ? <p role="status" style={{ margin: 0, padding: 11, borderRadius: 9, background: '#fff0ef', color: '#b42318', fontSize: 12, fontWeight: 800 }}>This seller fulfilment was cancelled. Contact marketplace support if you need help.</p> : <ol style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 6, padding: 0, margin: 0 }}>
      {stageLabels.map((label, index) => {
        const complete = current >= index;
        const active = current === index;
        return <li key={label} style={{ minWidth: 0, display: 'grid', gap: 7, alignContent: 'start' }}>
          <span aria-hidden="true" style={{ height: 5, borderRadius: 8, background: complete ? '#18a985' : '#e5eaf2' }} />
          <span style={{ color: active ? '#087f68' : complete ? '#42516a' : '#98a2b3', fontSize: 10, lineHeight: 1.35, fontWeight: active ? 900 : 650 }}>{label}</span>
        </li>;
      })}
    </ol>}
    <p style={{ margin: 0, color: '#718096', fontSize: 11, lineHeight: 1.5 }}>{status === 'PENDING' ? 'The seller has received the order request and has not started fulfilment.' : status === 'PROCESSING' ? 'The seller has started preparing the items.' : status === 'SHIPPED' ? 'The seller has marked the items as shipped.' : status === 'DELIVERED' ? 'The seller has marked the items as delivered.' : 'The seller has cancelled this fulfilment.'}</p>
  </div>;
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [startingPayment, setStartingPayment] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(response.status === 401 ? 'Sign in to view this order.' : data.message || 'Order not found.');
        if (active) setOrder(data);
      })
      .catch(error => { if (active) setError(error.message || 'Unable to load order.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.id]);

  if (loading) return <main className="orders-page"><p role="status">Loading order…</p></main>;
  async function startPayment() {
    if (!order) return;
    setStartingPayment(true);
    setActionError('');
    try {
      const response = await fetch('/api/payments/orders/' + encodeURIComponent(order.id) + '/initialize', { method: 'POST' });
      const data = await response.json();
      if (!response.ok || !data.authorizationUrl) throw new Error(data.message || 'Unable to start Paystack checkout.');
      window.location.assign(data.authorizationUrl);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to start payment.');
      setStartingPayment(false);
    }
  }

  async function cancelOrder() {
    if (!order) return;
    setCancelling(true);
    setActionError('');
    setActionMessage('');
    try {
      const response = await fetch('/api/orders/' + encodeURIComponent(order.id) + '/cancel', { method: 'PATCH' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to cancel this order.');
      setOrder(data);
      setConfirmCancel(false);
      setActionMessage('Your unpaid order has been cancelled.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to cancel this order.');
    } finally {
      setCancelling(false);
    }
  }

  if (error || !order) return <main className="orders-page"><section className="orders-empty"><h1>Order unavailable</h1><p>{error || 'This order could not be found.'}</p><Link href="/orders">Back to orders</Link></section></main>;

  const delivered = order.vendorOrders.length > 0 && order.vendorOrders.every(group => group.status === 'DELIVERED');
  return <main className="orders-page">
    <Link href="/orders" className="cart-back-link">← All orders</Link>
    <header className="orders-heading">
      <p className="eyebrow">ORDER TRACKING</p>
      <h1>{order.orderNumber}</h1>
      <p>Placed {new Date(order.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
      <span className="order-status">{delivered ? 'Delivered' : pretty(order.status)}</span>
    </header>

    {order.payment?.status === 'SUCCESS' || order.status === 'PAID' ? <section className="order-cancel-panel"><strong>Payment confirmed</strong><p>Your Paystack payment has been verified. Sellers can now access the order for fulfilment.</p></section> : <section className="order-cancel-panel"><div><strong>{order.payment?.status === 'PENDING' ? 'Payment awaiting confirmation' : 'Complete your payment'}</strong><p>Pay securely with Paystack. Your order will only be marked paid after the payment is independently verified.</p></div><button type="button" className="checkout-submit" disabled={startingPayment} onClick={startPayment}>{startingPayment ? 'Connecting to Paystack…' : 'Pay securely with Paystack'}</button>{actionError && <p className="order-cancel-error" role="alert">{actionError}</p>}</section>}

    {order.status === 'PENDING' && !order.payment && <section className="order-cancel-panel">
      <div><strong>Changed your mind?</strong><p>This order has not been paid for or started by the sellers. You can cancel it here.</p></div>
      {!confirmCancel ? <button type="button" className="order-cancel-button" onClick={() => { setConfirmCancel(true); setActionError(''); }}>Cancel order</button> : <div className="order-cancel-confirm">
        <span>Cancel this order and all its seller requests?</span>
        <button type="button" disabled={cancelling} onClick={cancelOrder}>{cancelling ? 'Cancelling…' : 'Yes, cancel order'}</button>
        <button type="button" disabled={cancelling} onClick={() => setConfirmCancel(false)}>Keep order</button>
      </div>}
      {actionError && <p className="order-cancel-error" role="alert">{actionError}</p>}
      {actionMessage && <p className="order-cancel-success" role="status">{actionMessage}</p>}
    </section>}
    <section className="order-detail-card" style={{ marginBottom: 16 }}>
      <h2>Fulfilment overview</h2>
      <p style={{ margin: 0, color: '#64748b', fontSize: 12, lineHeight: 1.6 }}>{order.vendorOrders.length} seller {order.vendorOrders.length === 1 ? 'is' : 'sellers are'} handling this order. Each seller updates their items separately, so progress can differ between sellers.</p>
      {order.vendorOrders.map((group, index) => <article className="seller-order" key={group.id}>
        <div className="seller-order-heading"><strong>{group.vendor.name}</strong><span className="order-status">{pretty(group.status)}</span></div>
        <FulfilmentProgress status={group.status} />
        <div style={{ display: 'grid', gap: 7, paddingTop: 7 }}>
          {group.items.map(item => <p key={item.id}>{item.product.name}<span>× {item.quantity}</span></p>)}
        </div>
        <strong>{money(Number(group.subtotal))}</strong>
      </article>)}
    </section>

    <div className="order-detail-layout">
      <section className="order-detail-card">
        <h2>Items in this order</h2>
        {order.items.map(item => <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid #edf0f5' }}>
          <div style={{ minWidth: 0 }}><strong style={{ display: 'block', color: '#172033', fontSize: 13 }}>{item.product.name}</strong><span style={{ color: '#718096', fontSize: 11 }}>{item.vendor.name} · Qty {item.quantity}</span></div>
          <strong style={{ flexShrink: 0, color: '#087f68', fontSize: 12 }}>{money(Number(item.lineTotal))}</strong>
        </div>)}
      </section>
      <aside className="order-detail-card">
        <h2>Delivery address</h2>
        <p>{order.shippingAddress.fullName}</p>
        <p>{order.shippingAddress.phone}</p>
        <p>{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.country}</p>
        {order.shippingAddress.deliveryInstructions && <p><strong>Delivery instructions:</strong> {order.shippingAddress.deliveryInstructions}</p>}
        <h2>Order summary</h2>
        <div className="order-total-row"><span>Items subtotal</span><strong>{money(Number(order.subtotal))}</strong></div>
        <div className="order-total-row"><span>Delivery fee</span><strong>{money(Number(order.deliveryFee))}</strong></div>
        <div className="order-total-row"><strong>Current order total</strong><strong>{money(Number(order.total))}</strong></div>
        <p className="order-payment-note">{order.payment?.status === 'SUCCESS' ? 'Paystack has verified this payment.' : 'Payment remains pending until Paystack confirms the transaction. Do not share your card details outside Paystack checkout.'}</p>
      </aside>
    </div>
    <p style={{ margin: '18px 0 0', color: '#718096', fontSize: 11, lineHeight: 1.6 }}>Order status is updated by the seller handling each part of your purchase. If an update looks incorrect, contact marketplace support before making another order.</p>
  </main>;
}
