import Link from 'next/link';
import WishlistContent from '../components/wishlist-content';

export default function WishlistPage() {
  return <main className="catalog-page">
    <header className="catalog-header">
      <Link className="brand" href="/">NEXA<span>MARKET</span></Link>
      <nav><Link href="/products">Shop products</Link><Link href="/account">My account</Link><Link href="/cart">Cart</Link></nav>
    </header>
    <section className="wishlist-page">
      <div className="wishlist-heading">
        <p className="eyebrow">YOUR SAVED FINDS</p>
        <h1>My wishlist</h1>
        <p>Keep the products you love in one place and come back when you are ready.</p>
      </div>
      <WishlistContent />
    </section>
  </main>;
}
