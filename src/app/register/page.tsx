import Link from 'next/link';
import AuthForm from '../components/auth-form';

export default function RegisterPage() {
  return <main className="auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <section className="auth-card">
      <p className="eyebrow">JOIN THE MARKETPLACE</p>
      <h1>Create your account</h1>
      <p className="muted">Create a customer account to discover stores and manage your orders.</p>
      <AuthForm mode="register" />
    </section>
    <p className="auth-foot">By continuing, you agree to use NexaMarket responsibly.</p>
  </main>;
}
