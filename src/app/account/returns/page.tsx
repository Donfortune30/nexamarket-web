import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import CustomerReturnHistory from './return-history';

export const dynamic = 'force-dynamic';

export default async function CustomerReturnsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to verify your account.');
  const user = await response.json();
  if (user.role !== 'CUSTOMER') redirect(user.role === 'VENDOR' ? '/vendor' : '/');
  return <main className="account-shell">
    <header className="topbar account-topbar"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header>
    <section className="account-panel">
      <p className="eyebrow">CUSTOMER ACCOUNT</p><h1>Returns &amp; exchanges</h1>
      <p className="muted">Track requests for delivered items. Open an order to start a new return or exchange.</p>
      <CustomerReturnHistory />
      <div className="account-links"><Link href="/orders">Order history</Link><Link href="/account">Account settings</Link><Link href="/support">Contact support</Link></div>
    </section>
  </main>;
}
