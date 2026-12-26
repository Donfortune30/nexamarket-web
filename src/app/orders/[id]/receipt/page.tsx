'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

type ReceiptOrder = {
  id: string; orderNumber: string; status: string; createdAt: string;
  subtotal: number | string; deliveryFee: number | string; rewardDiscount?: number | string; couponCode?: string | null; couponDiscount?: number | string;
  pointsRedeemed?: number; total: number | string; paymentMethod?: string;
  shippingAddress: Record<string, string>;
  items: Array<{ id: string; quantity: number; unitPrice: number | string; lineTotal: number | string; product: { name: string }; vendor: { name: string } }>;
  payment?: { status: string; provider?: string; providerChannel?: string; providerRef?: string | null } | null;
};
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);
const label = (value?: string) => value ? value.toLowerCase().replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Not recorded';

export default function OrderReceiptPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<ReceiptOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetch('/api/orders/' + encodeURIComponent(id), { cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(response.status === 401 ? 'Sign in to view this receipt.' : data.message || 'Receipt unavailable.');
        if (active) setOrder(data);
      })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load receipt.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <main className="orders-page"><p role="status">Preparing your receipt…</p></main>;
  if (!order) return <main className="orders-page"><section className="orders-empty"><h1>Receipt unavailable</h1><p>{error || 'This receipt could not be found.'}</p><Link href="/orders">Back to orders</Link></section></main>;

  return <main className="orders-page">
    <div className="receipt-actions"><Link href={'/orders/' + encodeURIComponent(order.id)}>← Back to order</Link><button type="button" className="checkout-submit" onClick={() => window.print()}>Print / Save as PDF</button></div>
    <article className="order-receipt" aria-label="Order receipt">
      <header className="receipt-header"><div><p className="eyebrow">NEXAMARKET</p><h1>Order receipt</h1><p>Thank you for shopping with NexaMarket.</p></div><span className="receipt-status">{label(order.payment?.status || 'PENDING')}</span></header>
      <div className="receipt-meta"><div><span>Order number</span><strong>{order.orderNumber}</strong></div><div><span>Order date</span><strong>{new Date(order.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</strong></div><div><span>Order status</span><strong>{label(order.status)}</strong></div><div><span>Payment method</span><strong>{label(order.payment?.providerChannel || order.payment?.provider || order.paymentMethod)}</strong></div><div><span>Payment status</span><strong>{label(order.payment?.status || 'PENDING')}</strong></div></div>
      <h2>Purchased items</h2>
      <div className="receipt-table-wrap"><table className="receipt-table"><thead><tr><th>Item</th><th>Seller</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead><tbody>{order.items.map(item=><tr key={item.id}><td>{item.product.name}</td><td>{item.vendor.name}</td><td>{item.quantity}</td><td>{money(Number(item.unitPrice))}</td><td>{money(Number(item.lineTotal))}</td></tr>)}</tbody></table></div>
      <section className="receipt-bottom"><div><h2>Delivery address</h2><p>{order.shippingAddress.fullName}</p><p>{order.shippingAddress.phone}</p><p>{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? ', ' + order.shippingAddress.addressLine2 : ''}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.country}</p></div><div className="receipt-totals"><h2>Payment summary</h2><p><span>Items subtotal</span><strong>{money(Number(order.subtotal))}</strong></p><p><span>Delivery charges</span><strong>{money(Number(order.deliveryFee))}</strong></p>{Number(order.couponDiscount || 0) > 0 && <p><span>Coupon discount ({order.couponCode || 'Coupon'})</span><strong>−{money(Number(order.couponDiscount))}</strong></p>}{Number(order.rewardDiscount || 0) > 0 && <p><span>Loyalty discount ({Number(order.pointsRedeemed || 0).toLocaleString()} pts)</span><strong>−{money(Number(order.rewardDiscount))}</strong></p>}<p className="receipt-grand-total"><span>Total paid / due</span><strong>{money(Number(order.total))}</strong></p></div></section>
      <footer className="receipt-footer"><strong>NexaMarket</strong><p>This receipt reflects the order information recorded by the marketplace. Payment is considered confirmed only when the payment status above is SUCCESS.</p></footer>
    </article>
    <style jsx>{`
      .receipt-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 0 16px;flex-wrap:wrap}
      .receipt-actions a{color:#087f68;font-weight:750;text-decoration:none}
      .order-receipt{background:#fff;color:#172033;border:1px solid #e2e8f0;border-radius:16px;padding:clamp(16px,4vw,32px);max-width:980px;margin:0 auto;box-shadow:0 8px 30px rgba(15,23,42,.06)}
      .receipt-header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:1px solid #e2e8f0;padding-bottom:20px}
      .receipt-header h1{font-size:clamp(24px,4vw,34px);margin:5px 0}.receipt-header p{margin:5px 0;color:#64748b}
      .receipt-status{background:#ecfdf5;color:#087f68;padding:7px 11px;border-radius:30px;font-size:12px;font-weight:800}
      .receipt-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:14px;padding:20px 0}
      .receipt-meta div{display:grid;gap:5px;min-width:0}.receipt-meta span{font-size:11px;color:#64748b}.receipt-meta strong{font-size:13px;overflow-wrap:anywhere}
      .order-receipt h2{font-size:16px;margin:18px 0 10px}
      .receipt-table-wrap{width:100%;overflow-x:auto}.receipt-table{width:100%;border-collapse:collapse;min-width:620px;font-size:12px}
      .receipt-table th,.receipt-table td{text-align:left;padding:11px 9px;border-bottom:1px solid #e8edf3}.receipt-table th{background:#f8fafc;color:#475569;font-size:11px}
      .receipt-bottom{display:grid;grid-template-columns:1fr minmax(240px,.8fr);gap:24px;margin-top:20px}
      .receipt-bottom p{font-size:12px;line-height:1.6;margin:4px 0;color:#475569}
      .receipt-totals p{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #edf0f5;padding:8px 0}
      .receipt-grand-total{font-size:15px;color:#087f68;font-weight:850}
      .receipt-footer{border-top:1px solid #e2e8f0;margin-top:24px;padding-top:14px;color:#64748b;font-size:11px;line-height:1.6}
      @media(max-width:620px){.receipt-bottom{grid-template-columns:1fr}.receipt-header{flex-direction:column}}
      @media print{ @page{size:A4;margin:14mm} :global(body){background:#fff!important} :global(nav),.receipt-actions{display:none!important} :global(.orders-page){padding:0!important;margin:0!important;max-width:none!important} .order-receipt{border:0;box-shadow:none;border-radius:0;padding:0;max-width:none} .receipt-table{min-width:0;font-size:10px}.receipt-table th,.receipt-table td{padding:7px 5px} .receipt-bottom{break-inside:avoid} }
    `}</style>
  </main>;
}
