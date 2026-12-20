import Link from 'next/link';

export default function TermsPage() {
  return <main className="auth-page">
    <Link className="brand auth-brand" href="/">NEXA<span>MARKET</span></Link>
    <article className="legal-page">
      <Link className="legal-back" href="/register">← Back to registration</Link>
      <p className="eyebrow">MARKETPLACE RULES</p>
      <h1>Terms of Service</h1>
      <p className="legal-meta">Version v1 · Effective 20 December 2026</p>
      <p>These terms describe the basic rules for using NexaMarket. By creating an account or using the marketplace, you agree to follow them.</p>
      <h2>1. Marketplace accounts</h2>
      <p>You must provide accurate account information, keep your sign-in credentials secure and promptly update information that changes. You are responsible for activity carried out through your account. Contact support if you suspect unauthorized access.</p>
      <h2>2. Buyers and orders</h2>
      <p>Product descriptions, prices, availability and seller information are presented to help you make a purchase decision. Check the order summary before submitting an order. An order confirmation is not proof that a payment has settled or that an item has shipped. Order and payment status shown in your account are the current records for the transaction.</p>
      <h2>3. Independent sellers</h2>
      <p>Vendors are independent marketplace participants. They are responsible for the accuracy and legality of their listings, product quality, fulfilment and compliance with applicable obligations. NexaMarket may review, restrict, hide or archive listings and may suspend vendor access when necessary to protect users or marketplace integrity.</p>
      <h2>4. Acceptable use</h2>
      <p>You must not use NexaMarket for unlawful activity, fraud, deceptive listings, infringement, harassment, security attacks or attempts to interfere with other users or marketplace operations.</p>
      <h2>5. Payments, delivery and refunds</h2>
      <p>Payment options, delivery coverage, fees, cancellation and refund conditions depend on the options actually made available at checkout and the applicable order terms. Do not treat a payment as successful until the marketplace confirms it. Nothing in these terms removes rights that cannot lawfully be excluded under applicable consumer-protection law.</p>
      <h2>6. Reviews and content</h2>
      <p>You may submit truthful and relevant product reviews. Do not post unlawful, misleading, abusive or confidential information. Reviews and listings may be moderated under marketplace rules.</p>
      <h2>7. Account restrictions</h2>
      <p>We may restrict or suspend accounts or content where reasonably necessary to investigate suspected misuse, protect users, comply with law or enforce these terms. We aim to preserve transaction and audit records where needed for legitimate business, security and legal purposes.</p>
      <h2>8. Changes and support</h2>
      <p>We may update these terms as the marketplace evolves. Material changes will be reflected in a new version and, where required, users will be asked to accept them. For help, use the <Link href="/support">NexaMarket Support Center</Link>.</p>
      <h2>9. Applicable law</h2>
      <p>These terms are intended to operate subject to applicable laws and regulations in Nigeria and any other jurisdiction relevant to a transaction. Mandatory statutory rights prevail where these terms conflict with them.</p>
      <p className="legal-meta">This is the current marketplace terms summary. It should receive review by qualified Nigerian legal counsel before being treated as the final legal agreement.</p>
      <Link href="/privacy">Read the Privacy Policy →</Link>
    </article>
  </main>;
}
