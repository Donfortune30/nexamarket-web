'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import './support.css';

type Message = { id: string; body: string; senderRole: string; createdAt: string };
type Ticket = { id: string; subject: string; status: string; createdAt: string; updatedAt: string; vendorOrderId?: string|null; vendor?: { name:string }|null; vendorOrder?: { order:{orderNumber:string} }|null; messages: Message[] };
type SupportContacts = { supportEmail?: string|null; supportPhone?: string|null };

export default function SupportPage() {
  const [tickets,setTickets] = useState<Ticket[]>([]);
  const [subject,setSubject] = useState('');
  const [message,setMessage] = useState('');
  const [reply,setReply] = useState<Record<string,string>>({});
  const [loading,setLoading] = useState(true);
  const [submitting,setSubmitting] = useState(false);
  const [active,setActive] = useState<string|null>(null);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [supportContacts,setSupportContacts] = useState<SupportContacts>({});

  const loadTickets = useCallback(async () => {
    setError('');
    try {
      const response=await fetch('/api/support/tickets',{cache:'no-store'});
      const data=await response.json();
      if(!response.ok) throw new Error(response.status===401?'Please sign in to contact support.':data.message||'Unable to load support requests.');
      setTickets(Array.isArray(data)?data:[]);
    } catch(e) { setError(e instanceof Error?e.message:'Unable to load support requests.'); }
    finally { setLoading(false); }
  },[]);
  useEffect(()=>{
    void loadTickets();
    fetch('/api/store-settings',{cache:'no-store'})
      .then(response=>response.ok?response.json():null)
      .then(data=>{if(data)setSupportContacts({supportEmail:data.supportEmail||null,supportPhone:data.supportPhone||null});})
      .catch(()=>undefined);
  },[loadTickets]);

  async function createTicket(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSubmitting(true); setError(''); setNotice('');
    try {
      const response=await fetch('/api/support/tickets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({subject,message})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.message||'Unable to submit your request.');
      if(data.ticket){setTickets(current=>[data.ticket,...current]);setActive(data.ticket.id);}
      setSubject('');setMessage('');setNotice('Your support request has been submitted.');
    } catch(e){setError(e instanceof Error?e.message:'Unable to submit your request.');}
    finally{setSubmitting(false);}
  }

  async function sendReply(ticket:Ticket) {
    const body=(reply[ticket.id]||'').trim(); if(!body)return;
    setSubmitting(true);setError('');setNotice('');
    try {
      const response=await fetch(`/api/support/tickets/${encodeURIComponent(ticket.id)}/reply`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:body})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.message||'Unable to send your reply.');
      if(data.ticket)setTickets(current=>current.map(item=>item.id===ticket.id?data.ticket:item));
      setReply(current=>({...current,[ticket.id]:''}));setNotice('Your reply has been sent.');
    } catch(e){setError(e instanceof Error?e.message:'Unable to send your reply.');}
    finally{setSubmitting(false);}
  }

  return <main className="support-page">
    <header className="support-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account" className="support-account-link">My account</Link></header>
    <div className="support-wrap">
      <div className="support-intro"><p className="eyebrow">CUSTOMER CARE</p><h1>How can we help?</h1><p>Send our team a message and keep every reply in one place. We’ll respond to your request here.</p></div>
      {error&&<p className="support-alert support-error" role="alert">{error}</p>}
      {notice&&<p className="support-alert support-success" role="status">{notice}</p>}
      {(supportContacts.supportEmail||supportContacts.supportPhone)&&<section className="support-contact-methods" aria-label="Official NexaMarket support contacts">
        <div><h2>Official support contacts</h2><p>Reach the NexaMarket support team directly, or send a ticket below.</p></div>
        <div className="support-contact-links">
          {supportContacts.supportEmail&&<a href={`mailto:${supportContacts.supportEmail}`}><span>Email support</span><strong>{supportContacts.supportEmail}</strong></a>}
          {supportContacts.supportPhone&&<a href={`tel:${supportContacts.supportPhone.replace(/[^+0-9]/g,'')}`}><span>Call support</span><strong>{supportContacts.supportPhone}</strong></a>}
        </div>
      </section>}
      <section className="support-compose">
        <div><h2>Contact support</h2><p>Tell us what you need help with. Please do not include passwords or payment card details.</p></div>
        <form onSubmit={createTicket}>
          <label htmlFor="support-subject">Subject</label><input id="support-subject" value={subject} onChange={e=>setSubject(e.target.value)} maxLength={120} required placeholder="What do you need help with?"/>
          <label htmlFor="support-message">Message</label><textarea id="support-message" value={message} onChange={e=>setMessage(e.target.value)} maxLength={4000} rows={5} required placeholder="Describe the issue and include any useful order reference."/>
          <button className="support-primary" disabled={submitting||!subject.trim()||!message.trim()}>{submitting?'Sending…':'Submit request'}</button>
        </form>
      </section>
      <section className="support-history"><div className="support-section-heading"><div><h2>Your support requests</h2><p>View responses and continue an open conversation.</p></div><button className="support-refresh" onClick={()=>void loadTickets()} type="button">Refresh</button></div>
        {loading?<p className="support-muted">Loading your requests…</p>:tickets.length===0?<div className="support-empty"><strong>No support requests yet</strong><p>When you contact our team, your conversations will appear here.</p></div>:<div className="support-ticket-list">{tickets.map(ticket=><article className="support-ticket" key={ticket.id}>
          <button className="support-ticket-toggle" type="button" onClick={()=>setActive(active===ticket.id?null:ticket.id)} aria-expanded={active===ticket.id}>
            <span><strong>{ticket.subject}</strong><small>{ticket.vendor ? 'Seller conversation · '+ticket.vendor.name+' · Order '+(ticket.vendorOrder?.order.orderNumber||'')+' · ' : 'Updated '}{new Date(ticket.updatedAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</small></span>
            <span className="support-ticket-meta"><em className={`support-status status-${ticket.status.toLowerCase()}`}>{ticket.status.replace('_',' ')}</em><b>{active===ticket.id?'−':'+'}</b></span>
          </button>
          {active===ticket.id&&<div className="support-thread">
            {ticket.messages.map(item=><div className={`support-message ${item.senderRole==='ADMIN'?'from-support':'from-customer'}`} key={item.id}><div className="support-message-top"><strong>{item.senderRole==='ADMIN'?'NexaMarket Support':item.senderRole==='VENDOR'?(ticket.vendor?.name||'Seller'):'You'}</strong><time>{new Date(item.createdAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</time></div><p>{item.body}</p></div>)}
            {ticket.status==='CLOSED'?<p className="support-muted">This request is closed. Submit a new request if you need more help.</p>:<div className="support-reply"><label htmlFor={`reply-${ticket.id}`}>Your reply</label><textarea id={`reply-${ticket.id}`} rows={3} maxLength={4000} value={reply[ticket.id]||''} onChange={e=>setReply(current=>({...current,[ticket.id]:e.target.value}))} placeholder="Add more information…"/><button className="support-primary" disabled={submitting||!(reply[ticket.id]||'').trim()} onClick={()=>void sendReply(ticket)} type="button">Send reply</button></div>}
          </div>}
        </article>)}</div>}
      </section>
      <p className="support-footnote">For your security, NexaMarket support will never ask for your password or one-time verification code.</p>
    </div>
  </main>;
}
