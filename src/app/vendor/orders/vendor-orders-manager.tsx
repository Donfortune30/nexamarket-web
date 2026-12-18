'use client';
import { useCallback, useEffect, useState } from 'react';
type Item = { id:string; quantity:number; product:{name:string;images:string[]} };
type Fulfilment = { id:string; status:string; subtotal:string|number; createdAt:string; order:{id:string;orderNumber:string;status:string;createdAt:string;shippingAddress:Record<string,string>;payment:{status:string}|null;customer:{firstName:string;lastName:string}}; items:Item[] };
const money=(v:number)=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:2}).format(v);
export default function VendorOrdersManager(){
 const [items,setItems]=useState<Fulfilment[]>([]);const [loading,setLoading]=useState(true);const [busy,setBusy]=useState('');const [error,setError]=useState('');const [message,setMessage]=useState('');
 const load=useCallback(async()=>{setLoading(true);setError('');try{const r=await fetch('/api/vendor/orders',{cache:'no-store'});const d=await r.json();if(!r.ok)throw new Error(d.message||'Unable to load seller orders.');setItems(d.items||[]);}catch(e){setError(e instanceof Error?e.message:'Unable to load seller orders.');}finally{setLoading(false);}},[]);
 useEffect(()=>{void load();},[load]);
 async function advance(order:Fulfilment,next:'PROCESSING'|'SHIPPED'|'DELIVERED'){setBusy(order.id);setError('');setMessage('');try{const r=await fetch(`/api/vendor/orders/${encodeURIComponent(order.id)}/status`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:next})});const d=await r.json();if(!r.ok)throw new Error(d.message||'Unable to update fulfilment.');setMessage(`${order.order.orderNumber} updated to ${next.toLowerCase()}.`);await load();}catch(e){setError(e instanceof Error?e.message:'Unable to update fulfilment.');}finally{setBusy('');}}
 return <section className="seller-orders-workspace">
  <div className="seller-orders-heading"><div><h2>Fulfilment queue</h2><p>Progress each seller order as it moves through fulfilment.</p></div><button type="button" onClick={()=>void load()} disabled={loading}>Refresh</button></div>
  {error&&<p className="vendor-message vendor-error" role="alert">{error}</p>}{message&&<p className="vendor-message vendor-success" role="status">{message}</p>}
  {loading?<div className="vendor-empty">Loading customer orders…</div>:items.length===0?<div className="vendor-empty"><h3>No customer orders yet</h3><p>Orders containing your products will appear here after customers submit an order request.</p></div>:<div className="seller-order-list">{items.map(order=>{const address=order.order.shippingAddress;const next=order.status==='PENDING'?'PROCESSING':order.status==='PROCESSING'?'SHIPPED':order.status==='SHIPPED'?'DELIVERED':null;const paymentVerified=order.order.payment?.status==='SUCCESS';return <article className="seller-order-card" key={order.id}>
   <div className="seller-order-card-head"><div><span className="eyebrow">ORDER</span><h3>{order.order.orderNumber}</h3><p>{new Date(order.order.createdAt).toLocaleDateString('en-NG',{dateStyle:'medium'})}</p></div><span className={`vendor-status vendor-status-${order.status.toLowerCase()}`}>{order.status}</span></div>
   <div className="seller-order-products">{order.items.map(item=><div key={item.id}><span>{item.product.name}</span><strong>× {item.quantity}</strong></div>)}</div>
   <div className="seller-order-buyer"><strong>{order.order.customer.firstName} {order.order.customer.lastName}</strong><span>{address.phone}</span><span>{address.addressLine1}, {address.city}, {address.state}, {address.country}</span></div>
   <div className="seller-order-bottom"><strong>{money(Number(order.subtotal))}</strong>{next&&paymentVerified?<button type="button" disabled={busy===order.id} onClick={()=>void advance(order,next)}>{busy===order.id?'Updating…':next==='PROCESSING'?'Accept & process':next==='SHIPPED'?'Mark as shipped':'Mark delivered'}</button>:next?<span className="seller-order-complete">Awaiting verified payment before fulfilment</span>:<span className="seller-order-complete">Fulfilment complete</span>}</div>
  </article>;})}</div>}
 </section>;
}
