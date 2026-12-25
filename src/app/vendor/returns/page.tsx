import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import VendorReturnsWorkspace from './vendor-returns-workspace';

export const dynamic = 'force-dynamic';

export default async function VendorReturnsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to verify your seller account.');
  const user = await response.json();
  if (user.role !== 'VENDOR') return <main className="vendor-page"><section className="vendor-panel"><h1>Seller access required</h1><Link className="button" href="/vendor">Seller home</Link></section></main>;
  return <main className="vendor-page">
    <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/vendor">Seller home</Link><Link href="/vendor/orders">Customer orders</Link><Link href="/vendor/order-issues">Order issues</Link><Link href="/account">My account</Link></nav></header>
    <section className="vendor-intro"><p className="eyebrow">SELLER WORKSPACE</p><h1>Returns &amp; exchanges</h1><p>Review customer requests for items from your store, respond with a decision, and record receipt of approved returns.</p></section>
    <VendorReturnsWorkspace />
  </main>;
}
