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

  const headers = { Authorization: `Bearer ${token}` };
  const base = getApiBaseUrl();
  const [pendingResponse, approvedResponse, rejectedResponse] = await Promise.all([
    fetch(`${base}/api/v1/vendors/admin/applications?status=PENDING`, { headers, cache: 'no-store' }),
    fetch(`${base}/api/v1/vendors/admin/applications?status=APPROVED`, { headers, cache: 'no-store' }),
    fetch(`${base}/api/v1/vendors/admin/applications?status=REJECTED`, { headers, cache: 'no-store' }),
  ]);
  const [pending, approved, rejected] = await Promise.all([
    pendingResponse.ok ? pendingResponse.json() : Promise.resolve({ total: 0 }),
    approvedResponse.ok ? approvedResponse.json() : Promise.resolve({ total: 0 }),
    rejectedResponse.ok ? rejectedResponse.json() : Promise.resolve({ total: 0 }),
  ]);
  const pendingCount = Number(pending.total ?? pending.items?.length ?? 0);
  const approvedCount = Number(approved.total ?? approved.items?.length ?? 0);
  const rejectedCount = Number(rejected.total ?? rejected.items?.length ?? 0);

  return <main className="admin-shell admin-command-shell">
    <aside className="admin-sidebar admin-command-sidebar">
      <Link className="admin-brand" href="/">NEXA<span>MARKET</span></Link>
      <p className="admin-sidebar-label">ADMIN CONTROL</p>
      <Link className="admin-nav-item active" href="/admin"><span>▦</span> Command centre</Link>
      <Link className="admin-nav-item" href="/admin/vendors"><span>♙</span> Vendor management <b>{pendingCount}</b></Link>
      <Link className="admin-nav-item" href="/admin/orders"><span>▤</span> Order operations</Link>
      <div className="admin-sidebar-note"><strong>Restricted workspace</strong><br/>Platform controls are available only to authorised administrators.</div>
      <Link className="admin-sidebar-bottom" href="/">← Back to marketplace</Link>
    </aside>
    <section className="admin-main admin-command-main">
      <header className="admin-command-topbar">
        <div><p className="admin-command-kicker">NEXAMARKET / PLATFORM CONTROL</p><h1>Admin command centre</h1><p>Marketplace oversight, seller governance and order operations.</p></div>
        <div className="admin-command-identity"><span className="admin-command-avatar">{String(user.firstName || 'A').slice(0,1).toUpperCase()}</span><span><strong>{user.firstName} {user.lastName}</strong><small>Platform administrator</small></span></div>
      </header>
      <section className="admin-command-status"><span className="admin-status-dot" /> PLATFORM WORKSPACE <strong>ADMINISTRATIVE CONTROL</strong><span className="admin-status-separator">·</span> Access verified</section>
      <section className="admin-command-metrics" aria-label="Marketplace administration metrics">
        <article className="admin-command-metric admin-metric-pending"><span>Awaiting review</span><strong>{pendingCount}</strong><small>Vendor applications requiring a decision</small><Link href="/admin/vendors">Review queue →</Link></article>
        <article className="admin-command-metric"><span>Approved vendors</span><strong>{approvedCount}</strong><small>Seller accounts approved by the platform</small><Link href="/admin/vendors?status=APPROVED">Manage vendors →</Link></article>
        <article className="admin-command-metric"><span>Rejected applications</span><strong>{rejectedCount}</strong><small>Applications not approved</small><Link href="/admin/vendors?status=REJECTED">View decisions →</Link></article>
      </section>
      <section className="admin-command-section">
        <div className="admin-command-section-heading"><div><p className="admin-command-kicker">OPERATIONS MODULES</p><h2>Manage the marketplace</h2></div><span>Administrator access only</span></div>
        <div className="admin-command-modules">
          <Link href="/admin/vendors" className="admin-command-module"><span className="admin-module-icon">♙</span><span><strong>Vendor governance</strong><small>Review applications, approve sellers and manage vendor status.</small></span><b>Open module →</b></Link>
          <Link href="/admin/orders" className="admin-command-module"><span className="admin-module-icon">▤</span><span><strong>Order operations</strong><small>Inspect marketplace orders and monitor fulfilment progress.</small></span><b>Open module →</b></Link>
        </div>
      </section>
      <section className="admin-command-notice"><strong>Security boundary</strong><p>This workspace is separate from customer shopping and account pages. Customer accounts cannot access administrative controls.</p></section>
    </section>
  </main>;
}
