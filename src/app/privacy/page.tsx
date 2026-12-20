import Link from 'next/link';

export default function PrivacyPage() {
  return <main className="auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <article className="legal-page">
      <Link className="legal-back" href="/register">← Back to registration</Link>
      <p className="eyebrow">YOUR INFORMATION</p>
      <h1>Privacy Policy</h1>
      <p className="legal-meta">Version v1 · Effective 20 December 2026</p>
      <p>This policy explains the main categories of personal information NexaMarket uses to operate the marketplace and support buyers and sellers.</p>
      <h2>1. Information we collect</h2>
      <p>Depending on how you use the service, we may process account details such as your name, email address and phone number; delivery and billing details; order, payment-status and support records; vendor application and store information; reviews; and technical information needed to secure and operate the service.</p>
      <h2>2. How we use information</h2>
      <p>We use information to create and secure accounts, process orders, coordinate marketplace activity, support deliveries where configured, manage vendor applications, prevent fraud, provide customer support, maintain records and comply with legal obligations.</p>
      <h2>3. Sharing</h2>
      <p>Information is shared only as needed for marketplace operations. For example, relevant order and delivery information may be shared with the seller or a delivery provider when necessary to fulfil an order. Payment details may be handled by the payment provider selected for a transaction. We do not publish private customer contact or delivery information as public product data.</p>
      <h2>4. Marketing choices</h2>
      <p>Agreeing to this Privacy Policy is not consent to receive marketing. Newsletter or promotional subscriptions are optional and require a separate affirmative choice. You can unsubscribe from marketing communications without closing your marketplace account.</p>
      <h2>5. Security and retention</h2>
      <p>We use access controls and other reasonable safeguards to protect information. No online service can guarantee absolute security. We retain information for as long as reasonably necessary for account operation, orders, dispute handling, security, recordkeeping and legal obligations, then delete or anonymize it where appropriate.</p>
      <h2>6. Your choices and rights</h2>
      <p>Subject to applicable law, you may request access to or correction of personal information and may raise concerns about how it is used. Some records may need to be retained to complete transactions, resolve disputes or meet legal requirements.</p>
      <h2>7. Children</h2>
      <p>NexaMarket is not designed for children to create accounts independently. A parent or guardian should contact support if they believe a child has provided personal information without appropriate authorization.</p>
      <h2>8. Changes and contact</h2>
      <p>We may update this policy as our services or legal obligations change. The version and effective date will be shown here. For privacy questions or requests, contact NexaMarket through the <Link href="/support">Support Center</Link>.</p>
      <p className="legal-meta">This is the current privacy summary and must be reviewed against actual data flows, vendors and applicable Nigerian data-protection requirements before final legal adoption.</p>
      <Link href="/terms">Read the Terms of Service →</Link>
    </article>
  </main>;
}
