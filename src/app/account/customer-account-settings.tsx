'use client';
import './customer-account-settings.css';
import { FormEvent, useState } from 'react';
type Props={firstName:string;lastName:string;phone?:string|null};
export default function CustomerAccountSettings({firstName,lastName,phone}:Props){
 const [profile,setProfile]=useState({firstName,lastName,phone:phone||''});
 const [password,setPassword]=useState({currentPassword:'',newPassword:'',confirmPassword:''});
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');
 async function saveProfile(e:FormEvent){e.preventDefault();setBusy(true);setError('');setNotice('');try{const r=await fetch('/api/users/me',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(profile)});const d=await r.json();if(!r.ok)throw new Error(d.message||'Unable to update profile.');setNotice('Your profile has been updated.');}catch(x){setError(x instanceof Error?x.message:'Unable to update profile.');}finally{setBusy(false);}}
 async function changePassword(e:FormEvent){e.preventDefault();setBusy(true);setError('');setNotice('');if(password.newPassword!==password.confirmPassword){setError('The new passwords do not match.');setBusy(false);return;}try{const r=await fetch('/api/auth/password',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({currentPassword:password.currentPassword,newPassword:password.newPassword})});const d=await r.json();if(!r.ok)throw new Error(d.message||'Unable to update password.');setNotice(d.message||'Password updated. Please sign in again.');setPassword({currentPassword:'',newPassword:'',confirmPassword:''});window.setTimeout(()=>window.location.assign('/login'),1200);}catch(x){setError(x instanceof Error?x.message:'Unable to update password.');}finally{setBusy(false);}}
 return <section className="customer-account-settings"><div className="customer-account-settings-grid">
 <form className="customer-account-settings-card" onSubmit={saveProfile}><p className="eyebrow">PERSONAL INFORMATION</p><h2>Edit or update profile</h2>
 <label>First name<input required maxLength={80} value={profile.firstName} onChange={e=>setProfile(v=>({...v,firstName:e.target.value}))}/></label>
 <label>Last name<input required maxLength={80} value={profile.lastName} onChange={e=>setProfile(v=>({...v,lastName:e.target.value}))}/></label>
 <label>Phone number<input type="tel" value={profile.phone} onChange={e=>setProfile(v=>({...v,phone:e.target.value}))} placeholder="+234…"/></label><button className="button" disabled={busy}>Save profile changes</button></form>
 <form className="customer-account-settings-card" onSubmit={changePassword}><p className="eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2>
 <label>Current password<input type="password" required autoComplete="current-password" value={password.currentPassword} onChange={e=>setPassword(v=>({...v,currentPassword:e.target.value}))}/></label>
 <label>New password<input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={password.newPassword} onChange={e=>setPassword(v=>({...v,newPassword:e.target.value}))}/></label>
 <label>Confirm new password<input type="password" required minLength={12} maxLength={128} autoComplete="new-password" value={password.confirmPassword} onChange={e=>setPassword(v=>({...v,confirmPassword:e.target.value}))}/></label>
 <small>Use at least 12 characters. Changing your password signs out other active sessions.</small><button className="button" disabled={busy}>Update password</button></form></div>
 {error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="success" role="status">{notice}</p>}</section>;
}