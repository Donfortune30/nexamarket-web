import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import LogoutButton from '../components/logout-button';
import WorkspaceShell from '../components/workspace-shell';
import EmailVerificationPanel from '../components/email-verification-panel';
import CustomerAccountSettings from './customer-account-settings';
import PhoneVerificationPanel from './phone-verification-panel';
import { getApiBaseUrl } from '../../lib/api-url';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to load your customer account.');
  const user = await response.json();
  if (user.role === 'VENDOR') redirect('/vendor');

  return <WorkspaceShell role="customer" title="Customer dashboard"><main className="account-shell">
    <header className="topbar account-topbar">
      <Link className="brand" href="/">NEXA<span>MARKET</span></Link>
      <LogoutButton />
    </header>
    <section className="account-panel">
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>Welcome, {user.firstName}</h1>
      <p className="muted">You are signed in as {user.email}.</p>
      <div className="account-status"><span>Account role</span><strong>{user.role}</strong></div>
      <EmailVerificationPanel email={user.email} verified={Boolean(user.emailVerifiedAt)} />
      <PhoneVerificationPanel initialPhone={user.phone} />
      <CustomerAccountSettings firstName={user.firstName} lastName={user.lastName} avatarUrl={user.avatarUrl} />
      <div className="account-links"><Link href="/orders">Order history</Link>{user.role === 'CUSTOMER' && <Link href="/account/rewards">Loyalty &amp; referrals</Link>}{user.role === 'CUSTOMER' && <><Link href="/account/returns">Returns &amp; exchanges</Link><Link href="/account/price-alerts">Price alerts</Link></>}<Link href="/account/addresses">Delivery addresses</Link><Link href="/notifications">Notifications</Link><Link href="/support">Contact support</Link><Link href="/wishlist">Saved items</Link></div>
      {user.role === 'ADMIN' ? <p className="muted">Administrator access is managed separately from customer shopping.</p> : <section className="account-seller-invite"><div><strong>Have a business to sell from?</strong><p>Apply for a NexaMarket vendor store using this same account. Your customer account and order history remain intact.</p></div><Link href="/vendor">Become a vendor →</Link></section>}
      <p className="muted">Manage your delivery details and keep track of marketplace order updates.</p>
      <Link className="button" href="/products">Continue shopping</Link>
    </section>
  </main></WorkspaceShell>;
}
