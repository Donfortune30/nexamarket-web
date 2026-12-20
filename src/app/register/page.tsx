import Link from 'next/link';
import AuthForm from '../components/auth-form';

export default function RegisterPage() {
  return <main className="auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <section className="auth-card">
      <p className="eyebrow">JOIN THE MARKETPLACE</p>
      <h1>Create your account</h1>
      <p className="muted">One account lets you shop as a customer and apply to open a seller store whenever you are ready.</p>
      <AuthForm mode="register" />
      <div className="register-seller-path">
        <strong>Want to sell on NexaMarket?</strong>
        <p>Create your account first, then submit a vendor application. Our team reviews every application before seller tools are activated.</p>
        <Link href="/vendor">Already have an account? Sign in and apply to become a vendor →</Link>
      </div>
    </section>
    <p className="auth-foot">Terms and privacy acceptance are required to create an account. Marketing updates are optional and handled separately.</p>
  </main>;
}
