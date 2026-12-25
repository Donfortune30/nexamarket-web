'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Order = { id: string; orderNumber: string; status: string; total: string | number; currency: string; createdAt: string; vendorOrders?: Array<{ id: string; status: string; vendor: { name: string } }> };
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(value);
const fulfilmentLabel = (status: string) => ({
  PENDING: 'Awaiting seller', PROCESSING: 'Being prepared', SHIPPED: 'On the way',
  DELIVERED: 'Delivered', CANCELLED: 'Cancelled',
}[status] || 'Status updating');

function FulfilmentSummary({ groups = [] }: { groups?: NonNullable<Order['vendorOrders']> }) {
  if (!groups.length) return <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 12 }}>Seller fulfilment details will appear here.</p>;
  const delivered = groups.filter(group => group.status === 'DELIVERED').length;
  const active = groups.filter(group => group.status !== 'DELIVERED' && group.status !== 'CANCELLED');
  return <div aria-label="Seller fulfilment summary" style={{ display: 'grid', gap: 7, margin: '10px 0 2px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, color: '#475569', fontSize: 11 }}>
      <span>{delivered} of {groups.length} seller shipment(s) delivered</span>
      <strong>{active.length ? 'In progress' : delivered === groups.length ? 'Complete' : 'Needs attention'}</strong>
    </div>
    <div style={{ height: 5, borderRadius: 8, background: '#e5eaf2', overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${groups.length ? delivered / groups.length * 100 : 0}%`, background: '#18a985', borderRadius: 8 }} />
    </div>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {groups.map(group => <span key={group.id} style={{ border: '1px solid #dbe5ef', borderRadius: 20, padding: '4px 8px', color: group.status === 'DELIVERED' ? '#087f68' : group.status === 'CANCELLED' ? '#b42318' : '#475569', fontSize: 10, fontWeight: 750 }}>
        {group.vendor.name}: {fulfilmentLabel(group.status)}
      </span>)}
    </div>
  </div>;
}

export default function OrdersPage() {
  const [orders,setOrders] = useState<Order[]>([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  useEffect(()=>{ let active=true; fetch('/api/orders',{cache:'no-store'}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(response.status===401?'Sign in to view your orders.':data.message||'Unable to load orders.');if(active)setOrders(Array.isArray(data)?data:[]);}).catch(e=>{if(active)setError(e.message||'Unable to load orders.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
  return <main className="orders-page">
    <header className="orders-heading"><p className="eyebrow">YOUR ACCOUNT</p><h1>Your orders</h1><p>Track orders and view the sellers handling each part of your purchase.</p></header>
    {loading?<p role="status">Loading your orders…</p>:error?<section className="orders-empty"><p>{error}</p><Link className="button" href="/login">Sign in</Link></section>:orders.length===0?<section className="orders-empty"><h2>No orders yet</h2><p>Your completed order requests will appear here.</p><Link className="button" href="/products">Explore products</Link></section>:<section className="orders-list">{orders.map(order=><article className="order-card" key={order.id}><div className="order-card-top"><div><span className="eyebrow">ORDER NUMBER</span><h2>{order.orderNumber}</h2></div><span className="order-status">{order.status}</span></div><div className="order-card-meta"><span>{new Date(order.createdAt).toLocaleDateString('en-NG',{dateStyle:'medium'})}</span><span>{order.vendorOrders?.length||0} seller(s)</span><strong>{money(Number(order.total))}</strong></div><FulfilmentSummary groups={order.vendorOrders} /><div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}><Link href={`/orders/${encodeURIComponent(order.id)}`} className="order-view-link">View order details →</Link><Link href={`/orders/${encodeURIComponent(order.id)}/receipt`} className="order-view-link">View / print receipt ↗</Link></div></article>)}</section>}
  </main>;
}
