'use client';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
export default function PasswordResetRequestForm(){
 const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const [error,setError]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError('');setMessage('');const form=new FormData(event.currentTarget);try{const response=await fetch('/api/auth/password-reset/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:String(form.get('email')||'')})});const data=await response.json();if(!response.ok)throw new Error(data.message||'Unable to request a password reset.');setMessage(data.message||'If an account exists, a reset link will be sent shortly.');}catch(e){setError(e instanceof Error?e.message:'Unable to request a password reset.');}finally{setBusy(false);}}
 return <form className="auth-form" onSubmit={submit}><p className="auth-form-audience">Account recovery</p><label className="field-required" htmlFor="reset-email">Email address</label><input id="reset-email" name="email" type="email" autoComplete="email" maxLength={254} required/><p className="form-hint">Enter the email address registered to your NexaMarket account.</p>{error&&<p className="error" role="alert">{error}</p>}{message&&<p className="success" role="status">{message}</p>}<button type="submit" disabled={busy}>{busy?'Sending…':'Send password reset link'}</button><p className="form-switch"><Link href="/login">Back to sign in</Link></p></form>;
}
