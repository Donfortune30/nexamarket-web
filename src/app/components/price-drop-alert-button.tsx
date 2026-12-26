'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';

export default function PriceDropAlertButton({ productId }: { productId: string }) {
  const [subscribed,setSubscribed]=useState(false);
  const [targetPrice,setTargetPrice]=useState('');
  const [draft,setDraft]=useState('');
  const [needsLogin,setNeedsLogin]=useState(false);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');

  const load=useCallback(async()=>{
    setLoading(true);setError('');
    try{
      const response=await fetch('/api/price-alerts/'+encodeURIComponent(productId),{cache:'no-store'});
      if(response.status===401){setNeedsLogin(true);return;}
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||'Unable to load price alert.');
      setSubscribed(Boolean(data.subscribed));
      const value=data.targetPrice==null?'':String(data.targetPrice);
      setTargetPrice(value);setDraft(value);setNeedsLogin(false);
    }catch(e){setError(e instanceof Error?e.message:'Unable to load price alert.');}
    finally{setLoading(false);}
  },[productId]);

  useEffect(()=>{void load();},[load]);

  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError('');setMessage('');
    try{
      const response=await fetch('/api/price-alerts/'+encodeURIComponent(productId),{
        method:subscribed?'PATCH':'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({targetPrice:draft.trim()?Number(draft):null}),
      });
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||'Unable to save price alert.');
      setSubscribed(true);
      const value=data.targetPrice==null?'':String(data.targetPrice);
      setTargetPrice(value);setDraft(value);
      setMessage('Price alert saved. We will notify you in NexaMarket when the price drops.');
    }catch(e){setError(e instanceof Error?e.message:'Unable to save price alert.');}
    finally{setBusy(false);}
  }

  async function cancel(){
    setBusy(true);setError('');setMessage('');
    try{
      const response=await fetch('/api/price-alerts/'+encodeURIComponent(productId),{method:'DELETE'});
      const data=await response.json();
      if(!response.ok)throw new Error(data.message||'Unable to cancel price alert.');
      setSubscribed(false);setTargetPrice('');setDraft('');setMessage('Price alert cancelled.');
    }catch(e){setError(e instanceof Error?e.message:'Unable to cancel price alert.');}
    finally{setBusy(false);}
  }

  if(needsLogin)return <div className="price-alert-control"><Link className="text-link" href={'/login?redirect='+encodeURIComponent('/products/'+productId)}>Sign in for price alerts</Link></div>;
  return <div className="price-alert-control">
    <form onSubmit={save}>
      <label htmlFor={'price-alert-target-'+productId}>Price-drop alert target (₦, optional)</label>
      <input id={'price-alert-target-'+productId} type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="Any price drop" value={draft} onChange={e=>setDraft(e.target.value)} disabled={loading||busy}/>
      <button type="submit" className="button" disabled={loading||busy}>{loading?'Checking…':busy?'Saving…':subscribed?'Update price alert':'Notify me when price drops'}</button>
    </form>
    {subscribed&&<button type="button" className="price-alert-cancel" disabled={busy} onClick={()=>void cancel()}>Cancel price alert</button>}
    {message&&<small role="status">{message}</small>}
    {error&&<small role="alert" className="catalog-error">{error}</small>}
  </div>;
}
