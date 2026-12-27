import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import VendorProductsManager from './vendor-products-manager';
import { getApiBaseUrl } from '../../../lib/api-url';
import WorkspaceShell from '../../components/workspace-shell';

export const dynamic = 'force-dynamic';

export default async function VendorProductsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');

  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to verify your seller account.');
  const user = await response.json();

  if (user.role !== 'VENDOR') {
    return <WorkspaceShell role="vendor" title="Products & inventory"><main className="vendor-page"><section className="vendor-panel">
      <p className="eyebrow">SELLER WORKSPACE</p>
      <h1>Seller access is not active</h1>
      <p className="muted">Your account must have an approved vendor application before you can manage products.</p>
      <Link className="button" href="/vendor">View application status</Link>
    </section></main></WorkspaceShell>;
  }

  return <WorkspaceShell role="vendor" title="Products & inventory"><main className="vendor-page">
    <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/vendor">Seller home</Link><Link href="/vendor/orders">Customer orders</Link><Link href="/account">My account</Link></nav></header>
    <section className="vendor-intro">
      <p className="eyebrow">SELLER WORKSPACE</p>
      <h1>Products & inventory</h1>
      <p>Create products, keep stock accurate and control which items are visible in the marketplace.</p>
    </section>
    <VendorProductsManager />
  </main></WorkspaceShell>;
}
