import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import RewardsDashboard from './rewards-dashboard';
import './rewards.css';

export const dynamic = 'force-dynamic';

export default async function RewardsPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login');
  const response = await fetch(`${getApiBaseUrl()}/api/v1/rewards/me`, {
    headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Unable to load your loyalty rewards.');
  const rewards = await response.json();
  return <main className="rewards-shell">
    <header className="topbar account-topbar">
      <Link className="brand" href="/">NEXA<span>MARKET</span></Link>
      <Link className="rewards-back" href="/account">My account</Link>
    </header>
    <section className="rewards-content">
      <p className="eyebrow">NEXAMARKET REWARDS</p>
      <h1>Loyalty &amp; referrals</h1>
      <p className="rewards-intro">Earn points when your completed orders are confirmed. Invite friends and earn referral rewards when they complete their first qualifying order.</p>
      <RewardsDashboard rewards={rewards} />
    </section>
  </main>;
}
