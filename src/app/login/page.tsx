import Link from 'next/link';
import AuthForm from '../components/auth-form';

export default function LoginPage() {
  return <main className="auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <section className="auth-card">
      <p className="eyebrow">WELCOME BACK</p>
      <h1>Sign in to NexaMarket</h1>
      <p className="muted">Access your customer account and keep your shopping in one place.</p>
      <AuthForm mode="login" />
      <p className="auth-admin-link">Administrator? <Link href="/admin/login">Use the Admin sign-in form</Link></p>
    </section>
    <p className="auth-foot">Secure customer access · NexaMarket</p>
  </main>;
}
