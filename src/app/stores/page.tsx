import Link from 'next/link';
import StoreDirectory from './store-directory';

export const metadata = {
  alternates: { canonical: '/stores' },
  title: 'Stores | NexaMarket',
  description: 'Discover verified stores and independent sellers on NexaMarket.',
};

export default function StoresPage() {
  return <main className="catalog-page">
    <header className="catalog-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/products">Products</Link><Link href="/account">My account</Link><Link className="catalog-sell-link" href="/vendor">Sell on NexaMarket</Link></nav></header>
    <section className="catalog-intro"><p className="eyebrow">VERIFIED SELLERS</p><h1>Shop trusted stores.</h1><p>Discover independent businesses approved to sell on NexaMarket.</p></section>
    <StoreDirectory />
  </main>;
}
