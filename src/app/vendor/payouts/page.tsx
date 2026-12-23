import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import VendorPayoutsWorkspace from './vendor-payouts-workspace';

export const dynamic = 'force-dynamic';

export default async function VendorPayoutsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const headers = { Authorization: `Bearer ${token}` };
  const baseUrl = getApiBaseUrl();
  const profile = await fetch(`${baseUrl}/api/v1/auth/me`, { headers, cache: 'no-store' });
  if (profile.status === 401) redirect('/login');
  if (!profile.ok) throw new Error('Unable to verify your seller account.');
  const user = await profile.json();
  if (user.role !== 'VENDOR') redirect('/vendor');
  const vendorResponse = await fetch(`${baseUrl}/api/v1/vendors/me`, { headers, cache: 'no-store' });
  if (!vendorResponse.ok) redirect('/vendor');
  const vendor = await vendorResponse.json();
  if (vendor.status !== 'APPROVED') {
    return <main className="vendor-page"><header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/vendor">Seller home</Link></header><section className="vendor-panel"><h1>Seller access is not active</h1><p className="muted">Payout tools are available after your seller account is approved.</p><Link className="button" href="/vendor">View seller status</Link></section></main>;
  }
  return <main className="vendor-page">
    <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/vendor">Seller home</Link><Link href="/vendor/orders">Orders</Link><Link href="/account">My account</Link></nav></header>
    <section className="vendor-intro"><p className="eyebrow">SELLER WORKSPACE</p><h1>Payouts & settlements</h1><p>Manage your verified bank account, request settlement of eligible delivered-order earnings, and track payout decisions.</p></section>
    <VendorPayoutsWorkspace />
  </main>;
}
