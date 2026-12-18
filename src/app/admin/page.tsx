import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../lib/api-url';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to verify administrator access.');
  const user = await response.json();
  if (user.role !== 'ADMIN') {
    return <main className="admin-denied"><section><p className="eyebrow">RESTRICTED WORKSPACE</p><h1>Administrator access required</h1><p>Your account does not have permission to access marketplace operations.</p><Link href="/">Return to marketplace</Link></section></main>;
  }

  const pendingResponse = await fetch(`${getApiBaseUrl()}/api/v1/vendors/admin/applications?status=PENDING`, {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
  });
  const pendingData = pendingResponse.ok ? await pendingResponse.json() : { total: 0 };

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/">NEXA<span>MARKET</span></Link>
      <p className="admin-sidebar-label">WORKSPACE</p>
      <Link className="admin-nav-item active" href="/admin">Overview</Link>
      <Link className="admin-nav-item" href="/admin/vendors">Vendor applications</Link>\n      <Link className="admin-nav-item" href="/admin/orders">Orders</Link>
      <div className="admin-sidebar-note">Review sellers and monitor marketplace fulfilment.</div>
      <Link className="admin-sidebar-bottom" href="/">Back to marketplace</Link>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><p className="eyebrow">PLATFORM ADMINISTRATION</p><h1>Operations overview</h1></div><span className="admin-user">{user.firstName} · ADMIN</span></header>
      <div className="admin-metrics">
        <article><span>Pending vendor applications</span><strong>{pendingData.total ?? 0}</strong><Link href="/admin/vendors">Review applications →</Link></article>
        <article><span>Marketplace status</span><strong className="admin-live">Operational</strong><p>Customer and seller APIs are online.</p></article>
      </div>
      <section className="admin-welcome"><h2>Marketplace operations</h2><p>Review seller applications before stores can publish products. Approved vendors can then manage their listings and inventory.</p><div className="admin-overview-links"><Link className="admin-primary-link" href="/admin/vendors">Open vendor applications</Link><Link className="admin-primary-link" href="/admin/orders">View marketplace orders</Link></div></section>
    </section>
  </main>;
}
