import Link from 'next/link';
import ProductCatalog from './product-catalog';

export const metadata = {
  alternates: { canonical: '/products' },
  title: 'Shop products | NexaMarket',
  description: 'Search products from independent Nigerian stores, compare prices and shop the NexaMarket marketplace.',
};

export default function ProductsPage() {
  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <Link className="brand" href="/">NEXA<span>MARKET</span></Link>
        <nav aria-label="Marketplace navigation">
          <Link href="/stores">Stores</Link>
          <Link href="/cart">Cart</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/account">My account</Link>
          <Link className="catalog-sell-link" href="/vendor">Sell on NexaMarket</Link>
        </nav>
      </header>
      <section className="catalog-intro">
        <p className="eyebrow">DISCOVER THE MARKETPLACE</p>
        <h1>Find products you’ll love.</h1>
        <p>Search products from independent stores, compare prices and discover something new.</p>
      </section>
      <ProductCatalog />
    </main>
  );
}
