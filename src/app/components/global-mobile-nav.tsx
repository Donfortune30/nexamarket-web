'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './cart-context';
const customerItems=[{href:'/products',label:'Shop',icon:'⌕'},{href:'/stores',label:'Stores',icon:'▤'},{href:'/cart',label:'Cart',icon:'🛒'},{href:'/wishlist',label:'Saved',icon:'♡'},{href:'/account',label:'Account',icon:'♙'}];
const vendorItems=[{href:'/vendor',label:'Store',icon:'⌂'},{href:'/vendor/products',label:'Products',icon:'▦'},{href:'/vendor/orders',label:'Orders',icon:'▤'},{href:'/account',label:'Account',icon:'♙'}];
export default function GlobalMobileNav(){
  const pathname=usePathname();
  const [role,setRole]=useState('');
  const { count } = useCart();
  useEffect(()=>{
    let active=true;
    fetch('/api/auth/me',{cache:'no-store'}).then(response=>response.ok?response.json():null).then(profile=>{if(active)setRole(profile?.role||'');}).catch(()=>{if(active)setRole('');});
    return()=>{active=false;};
  },[pathname]);
  if(['/login','/register'].includes(pathname)) return null;
  const items=role==='VENDOR'&&pathname.startsWith('/vendor')?vendorItems:customerItems;
  return <>
    <nav className="global-mobile-nav" aria-label="Primary navigation">{items.map(item=>{
      const active=pathname===item.href||(item.href!=='/'&&pathname.startsWith(item.href+'/'))||(item.href==='/account'&&(pathname.startsWith('/orders')||pathname.startsWith('/notifications')));
      return <Link key={item.href} href={item.href} className={active?'active':undefined} aria-current={active?'page':undefined}><span className="global-mobile-nav-icon" aria-hidden="true">{item.icon}{item.href==='/cart'&&count>0?<span className="cart-count-badge" aria-label={`${count} items in cart`}>{count>99?'99+':count}</span>:null}</span><span>{item.label}</span></Link>;
    })}</nav>
    <Link href="/cart" className="desktop-cart-shortcut" aria-label={`Shopping cart, ${count} items`}>
      <span aria-hidden="true">🛒</span>{count>0?<span className="cart-count-badge">{count>99?'99+':count}</span>:null}
    </Link>
  </>;
}
