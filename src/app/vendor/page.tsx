import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import VendorApplicationForm from './vendor-application-form';
import { getApiBaseUrl } from '../../lib/api-url';

export const dynamic = 'force-dynamic';

export default async function VendorPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');

  const headers = { Authorization: `Bearer ${token}` };
  const baseUrl = getApiBaseUrl();
  const profileResponse = await fetch(`${baseUrl}/api/v1/auth/me`, { headers, cache: 'no-store' });
  if (profileResponse.status === 401) redirect('/login');
  if (!profileResponse.ok) throw new Error('Unable to load your account.');

  const user = await profileResponse.json();
  if (user.role === 'ADMIN') {
    return <main className="vendor-page"><section className="vendor-panel">
      <p className="eyebrow">NEXAMARKET SELLER CENTRE</p>
      <h1>Administrator account</h1>
      <p className="muted">Administrator accounts cannot submit vendor applications.</p>
      <Link className="button" href="/">Return to marketplace</Link>
    </section></main>;
  }

  const vendorResponse = await fetch(`${baseUrl}/api/v1/vendors/me`, { headers, cache: 'no-store' });
  if (vendorResponse.status === 404) {
    return <main className="vendor-page">
      <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header>
      <section className="vendor-intro">
        <p className="eyebrow">SELL ON NEXAMARKET</p>
        <h1>Bring your business online.</h1>
        <p>Tell us about your store. Our team will review your application before seller tools and product listings are enabled.</p>
      </section>
      <VendorApplicationForm email={user.email} />
    </main>;
  }
  if (!vendorResponse.ok) throw new Error('Unable to load your vendor application.');

  const vendor = await vendorResponse.json();
  const statusCopy: Record<string, { title: string; description: string }> = {
    PENDING: { title: 'Application under review', description: 'Your application has been received. Seller tools will be enabled after an administrator completes the review.' },
    APPROVED: { title: 'Your store is approved', description: 'Your seller account has been approved. Product and store-management tools are being prepared for your workspace.' },
    REJECTED: { title: 'Application not approved', description: vendor.reviewNote || 'Your application was not approved. Please review the information submitted before contacting support.' },
    SUSPENDED: { title: 'Seller account suspended', description: vendor.reviewNote || 'Your seller account is currently suspended. Contact marketplace support for assistance.' },
  };
  const status = statusCopy[vendor.status] ?? statusCopy.PENDING;

  return <main className="vendor-page">
    <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header>
    <section className="vendor-panel">
      <p className="eyebrow">SELLER APPLICATION</p>
      <span className={`vendor-status vendor-status-${String(vendor.status).toLowerCase()}`}>{vendor.status.replace('_', ' ')}</span>
      <h1>{status.title}</h1>
      <p className="muted">{status.description}</p>
      <div className="vendor-details">
        <div><span>Store name</span><strong>{vendor.name}</strong></div>
        <div><span>Application submitted</span><strong>{new Date(vendor.createdAt).toLocaleDateString('en-NG')}</strong></div>
      </div>
      {vendor.status === 'APPROVED' && <div className="vendor-workspace-links"><Link className="button" href="/vendor/products">Manage products & inventory</Link><Link className="button" href="/vendor/orders">View customer orders</Link></div>}
      <Link className="button" href="/">Return to marketplace</Link>
    </section>
  </main>;
}
