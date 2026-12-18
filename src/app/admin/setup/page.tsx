import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import AdminBootstrapForm from './admin-bootstrap-form';

export const dynamic = 'force-dynamic';

export default async function AdminSetupPage() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) redirect('/login?next=/admin/setup');

  return <main className="admin-setup-page">
    <header><Link className="brand" href="/">NEXA<span>MARKET</span></Link></header>
    <AdminBootstrapForm />
  </main>;
}
