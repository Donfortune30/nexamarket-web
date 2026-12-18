import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import LogoutButton from '../components/logout-button';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const apiUrl = process.env.API_URL;
  if (!apiUrl) throw new Error('API_URL is not configured.');

  const response = await fetch(`${apiUrl.replace(/\/$/, '')}/api/v1/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to load your customer account.');
  const user = await response.json();

  return <main className="account-shell">
    <header className="topbar account-topbar">
      <Link className="brand" href="/">NEXA<span>MARKET</span></Link>
      <LogoutButton />
    </header>
    <section className="account-panel">
      <p className="eyebrow">CUSTOMER ACCOUNT</p>
      <h1>Welcome, {user.firstName}</h1>
      <p className="muted">You are signed in as {user.email}.</p>
      <div className="account-status"><span>Account role</span><strong>{user.role}</strong></div>
      <p className="muted">Order history, saved addresses and shopping preferences will appear here as those marketplace services are delivered.</p>
      <Link className="button" href="/products">Continue shopping</Link>
    </section>
  </main>;
}
