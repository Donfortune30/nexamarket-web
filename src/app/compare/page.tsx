import Link from 'next/link';
import CompareWorkspace from './compare-workspace';

export const metadata = {
  title: 'Compare products',
  description: 'Compare product prices, sellers, availability and details side by side on NexaMarket.',
};

export default function ComparePage() {
  return <main className="catalog-page">
    <header className="catalog-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/products">All products</Link><Link href="/account">My account</Link></nav></header>
    <section className="catalog-heading"><p className="eyebrow">SHOP SMARTER</p><h1>Compare products</h1><p>Review prices, sellers, stock and product details side by side.</p></section>
    <CompareWorkspace />
  </main>;
}
