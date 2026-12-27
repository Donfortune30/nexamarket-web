'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';
import LogoutButton from './logout-button';
import NexaAssistant from './nexa-assistant';

type Role = 'customer' | 'vendor';
type Item = { label: string; href: string; icon: string };

const navigation: Record<Role, Item[]> = {
  customer: [
    { label: 'Overview', href: '/account', icon: '⌂' },
    { label: 'My orders', href: '/orders', icon: '▤' },
    { label: 'Saved items', href: '/wishlist', icon: '♡' },
    { label: 'Delivery addresses', href: '/account/addresses', icon: '⌖' },
    { label: 'Returns & exchanges', href: '/account/returns', icon: '↶' },
    { label: 'Loyalty & referrals', href: '/account/rewards', icon: '✧' },
    { label: 'Price alerts', href: '/account/price-alerts', icon: '⌁' },
    { label: 'Notifications', href: '/notifications', icon: '♧' },
    { label: 'Customer support', href: '/support', icon: '?' },
    { label: 'Continue shopping', href: '/products', icon: '⌕' },
  ],
  vendor: [
    { label: 'Store overview', href: '/vendor', icon: '⌂' },
    { label: 'Products & inventory', href: '/vendor/products', icon: '▦' },
    { label: 'Customer orders', href: '/vendor/orders', icon: '▤' },
    { label: 'Order issues', href: '/vendor/order-issues', icon: '!' },
    { label: 'Returns & exchanges', href: '/vendor/returns', icon: '↶' },
    { label: 'Payouts & settlements', href: '/vendor/payouts', icon: '₦' },
    { label: 'Customer conversations', href: '/vendor/support', icon: '✉' },
    { label: 'Product questions', href: '/vendor/questions', icon: '?' },
    { label: 'My account', href: '/account', icon: '♙' },
    { label: 'Marketplace', href: '/products', icon: '⌕' },
  ],
};

export default function WorkspaceShell({ role, title, children }: { role: Role; title: string; children: ReactNode }) {
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = useMemo(() => navigation[role].filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase())), [role, query]);
  const customer = role === 'customer';

  return <div className={'workspace-app ' + (customer ? 'workspace-customer' : 'workspace-vendor')}>
    <aside className={'workspace-sidebar ' + (mobileOpen ? 'is-open' : '')} aria-label={customer ? 'Customer navigation' : 'Seller navigation'}>
      <Link className="workspace-brand" href="/"><span className="workspace-brand-mark">N</span><span>NEXA<strong>MARKET</strong><small>{customer ? 'CUSTOMER SPACE' : 'SELLER CENTRE'}</small></span></Link>
      <div className="workspace-nav-label">{customer ? 'YOUR ACCOUNT' : 'BUSINESS MANAGEMENT'}</div>
      <nav className="workspace-nav">
        {items.map(item => <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={'workspace-nav-link ' + (pathname === item.href ? 'active' : '')}><span className="workspace-nav-icon">{item.icon}</span><span>{item.label}</span></Link>)}
        {items.length === 0 && <p className="workspace-no-results">No matching sections.</p>}
      </nav>
      <div className="workspace-sidebar-foot"><span className="workspace-online-dot" /><span><strong>Secure workspace</strong><small>{customer ? 'Customer account' : 'Seller account'}</small></span></div>
    </aside>
    {mobileOpen && <button className="workspace-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <div className="workspace-main">
      <header className="workspace-header">
        <button className="workspace-menu-toggle" type="button" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>☰</button>
        <div className="workspace-header-title"><span>{customer ? 'NEXAMARKET / CUSTOMER' : 'NEXAMARKET / SELLER CENTRE'}</span><strong>{title}</strong></div>
        <label className="workspace-search"><span aria-hidden="true">⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder={customer ? 'Search account sections…' : 'Search seller tools…'} aria-label="Search dashboard navigation" /><kbd>⌘ K</kbd></label>
        <div className="workspace-header-actions"><Link href={customer ? '/products' : '/vendor'} className="workspace-view-market">{customer ? 'Shop' : 'Store'}</Link><Link href="/account" className="workspace-account-link">Account</Link><LogoutButton /></div>
      </header>
      <div className="workspace-content">{children}</div>
      <NexaAssistant role={role} />
    </div>
  </div>;
}
