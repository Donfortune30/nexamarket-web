import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminVendorApplications from './vendor-applications';
import { getApiBaseUrl } from '../../../lib/api-url';

export const dynamic = 'force-dynamic';

export default async function AdminVendorsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/admin/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
  });
  if (response.status === 401) redirect('/admin/login');
  if (!response.ok) throw new Error('Unable to verify administrator access.');
  const user = await response.json();
  if (user.role !== 'ADMIN') redirect('/admin');

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/">NEXA<span>MARKET</span></Link>
      <p className="admin-sidebar-label">WORKSPACE</p>
      <Link className="admin-nav-item" href="/admin">Overview</Link>
      <Link className="admin-nav-item active" href="/admin/vendors">Vendor applications</Link>
      <Link className="admin-nav-item" href="/admin/orders">Orders</Link>
      <div className="admin-sidebar-note">Seller accounts stay restricted until approved.</div>
      <Link className="admin-sidebar-bottom" href="/">Back to marketplace</Link>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><p className="eyebrow">SELLER OPERATIONS</p><h1>Vendor applications</h1></div><span className="admin-user">{user.firstName} · ADMIN</span></header>
      <AdminVendorApplications />
    </section>
  </main>;
}
