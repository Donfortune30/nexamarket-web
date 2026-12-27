import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import VendorOrdersManager from './vendor-orders-manager';
import WorkspaceShell from '../../components/workspace-shell';
export const dynamic = 'force-dynamic';
export default async function VendorOrdersPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to verify your seller account.');
  const user = await response.json();
  if (user.role !== 'VENDOR') return <WorkspaceShell role="vendor" title="Customer orders"><main className="vendor-page"><section className="vendor-panel"><h1>Seller access is not active</h1><p className="muted">Only approved seller accounts can manage customer fulfilment.</p><Link className="button" href="/vendor">View seller status</Link></section></main></WorkspaceShell>;
  return <WorkspaceShell role="vendor" title="Customer orders"><main className="vendor-page">
    <header className="vendor-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/vendor">Seller home</Link><Link href="/vendor/products">Products & inventory</Link><Link href="/account">My account</Link></nav></header>
    <section className="vendor-intro"><p className="eyebrow">SELLER WORKSPACE</p><h1>Customer orders</h1><p>Manage only the items ordered from your store. Customer delivery details are shown only to your approved seller account.</p></section>
    <VendorOrdersManager />
  </main></WorkspaceShell>;
}
