import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import CustomerPriceAlerts from './price-alerts';

export const dynamic = 'force-dynamic';

export default async function CustomerPriceAlertsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to verify your account.');
  const user = await response.json();
  if (user.role !== 'CUSTOMER') redirect(user.role === 'VENDOR' ? '/vendor' : '/');
  return <main className="account-shell">
    <header className="topbar account-topbar"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header>
    <section className="account-panel account-price-alerts-panel">
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>My price alerts</h1>
      <p className="muted">Keep an eye on products you want. We will notify you in NexaMarket when their prices drop.</p>
      <CustomerPriceAlerts />
      <div className="account-links"><Link href="/wishlist">Saved items</Link><Link href="/account">Account settings</Link><Link href="/products">Continue shopping</Link></div>
    </section>
  </main>;
}
