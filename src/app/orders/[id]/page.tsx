'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

type OrderData = { id:string; orderNumber:string; status:string; subtotal:string|number; deliveryFee:string|number; total:string|number; createdAt:string; shippingAddress:Record<string,string>; items:Array<{id:string;quantity:number;unitPrice:string|number;lineTotal:string|number;product:{name:string;images:string[]};vendor:{name:string}}> ; vendorOrders:Array<{id:string;status:string;subtotal:string|number;vendor:{name:string};items:Array<{id:string;quantity:number;product:{name:string}}>}> };
const money=(value:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(value);

export default function OrderDetailPage(){
  const params=useParams<{id:string}>();
  const [order,setOrder]=useState<OrderData|null>(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);
  useEffect(()=>{let active=true;fetch(`/api/orders/${encodeURIComponent(params.id)}`,{cache:'no-store'}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(response.status===401?'Sign in to view this order.':data.message||'Order not found.');if(active)setOrder(data);}).catch(e=>{if(active)setError(e.message||'Unable to load order.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[params.id]);
  if(loading)return <main className="orders-page"><p role="status">Loading order…</p></main>;
  if(error||!order)return <main className="orders-page"><section className="orders-empty"><h1>Order unavailable</h1><p>{error||'This order could not be found.'}</p><Link href="/orders">Back to orders</Link></section></main>;
  return <main className="orders-page"><Link href="/orders" className="cart-back-link">← All orders</Link><header className="orders-heading"><p className="eyebrow">ORDER DETAILS</p><h1>{order.orderNumber}</h1><p>Placed {new Date(order.createdAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})} · <span className="order-status">{order.status}</span></p></header><div className="order-detail-layout"><section className="order-detail-card"><h2>Seller fulfilment</h2>{order.vendorOrders.map(group=><article className="seller-order" key={group.id}><div className="seller-order-heading"><strong>{group.vendor.name}</strong><span className="order-status">{group.status}</span></div>{group.items.map(item=><p key={item.id}>{item.product.name} <span>× {item.quantity}</span></p>)}<strong>{money(Number(group.subtotal))}</strong></article>)}</section><aside className="order-detail-card"><h2>Delivery address</h2><p>{order.shippingAddress.fullName}</p><p>{order.shippingAddress.phone}</p><p>{order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.state}, {order.shippingAddress.country}</p><h2>Payment summary</h2><div className="order-total-row"><span>Items subtotal</span><strong>{money(Number(order.subtotal))}</strong></div><div className="order-total-row"><span>Delivery</span><span>Not calculated</span></div><div className="order-total-row"><strong>Current subtotal</strong><strong>{money(Number(order.total))}</strong></div><p className="order-payment-note">Payment is not collected in this order request. You will be able to pay when a payment provider is connected.</p></aside></div></main>;
}
