import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getApiBaseUrl } from '../../../../lib/api-url';
import AddressManager from './address-manager';
export const dynamic = 'force-dynamic';
export default async function AddressesPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/addresses`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (response.status === 401) redirect('/login');
  const addresses = response.ok ? await response.json() : [];
  return <main className="account-shell"><header className="topbar account-topbar"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><Link href="/account">My account</Link></header><AddressManager initialAddresses={addresses}/></main>;
}
