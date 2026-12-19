import Link from 'next/link';
import AuthForm from '../../components/auth-form';

export const metadata = { title: 'Admin sign in | NexaMarket', robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return <main className="auth-page admin-auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <section className="auth-card">
      <p className="eyebrow">RESTRICTED ADMIN ACCESS</p>
      <h1>Administrator sign in</h1>
      <p className="muted">Use your authorised administrator account to access marketplace operations. Customer accounts cannot enter this workspace.</p>
      <AuthForm mode="login" audience="admin" />
      <p className="form-switch"><Link href="/login">Return to customer sign in</Link></p>
    </section>
    <p className="auth-foot">Secure administrator access · NexaMarket</p>
  </main>;
}
