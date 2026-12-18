'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Order = { id: string; orderNumber: string; status: string; total: string | number; currency: string; createdAt: string; vendorOrders?: Array<{ id: string; vendor: { name: string } }> };
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);

export default function OrdersPage() {
  const [orders,setOrders] = useState<Order[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  useEffect(()=>{ let active=true; fetch('/api/orders',{cache:'no-store'}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(response.status===401?'Sign in to view your orders.':data.message||'Unable to load orders.');if(active)setOrders(Array.isArray(data)?data:[]);}).catch(e=>{if(active)setError(e.message||'Unable to load orders.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  return <main className="orders-page">
    <header className="orders-heading"><p className="eyebrow">YOUR ACCOUNT</p><h1>Your orders</h1><p>Track orders and view the sellers handling each part of your purchase.</p></header>
    {loading?<p role="status">Loading your orders…</p>:error?<section className="orders-empty"><p>{error}</p><Link className="button" href="/login">Sign in</Link></section>:orders.length===0?<section className="orders-empty"><h2>No orders yet</h2><p>Your completed order requests will appear here.</p><Link className="button" href="/products">Explore products</Link></section>:<section className="orders-list">{orders.map(order=><article className="order-card" key={order.id}><div className="order-card-top"><div><span className="eyebrow">ORDER NUMBER</span><h2>{order.orderNumber}</h2></div><span className="order-status">{order.status}</span></div><div className="order-card-meta"><span>{new Date(order.createdAt).toLocaleDateString('en-NG',{dateStyle:'medium'})}</span><span>{order.vendorOrders?.length||0} seller(s)</span><strong>{money(Number(order.total))}</strong></div><Link href={`/orders/${encodeURIComponent(order.id)}`} className="order-view-link">View order details →</Link></article>)}</section>}
  </main>;
}
