import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';
import MoneyDisplay from '../../components/money-display';

export const dynamic = 'force-dynamic';


export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const response = await fetch(`${getApiBaseUrl()}/api/v1/vendors/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load this store.');
  const store = await response.json();

  const reputation = store.reputation ?? { averageRating: 0, verifiedReviewCount: 0, deliveredOrderCount: 0, businessVerified: false };

  return <main className="catalog-page">
    <header className="catalog-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/stores">All stores</Link><Link href="/products">Products</Link></nav></header>
    <section className="store-profile">
      <div className="store-avatar store-avatar-large">{store.name.slice(0, 1).toUpperCase()}</div>
      <div className="store-profile-main">
        <p className="eyebrow">NEXAMARKET SELLER PROFILE</p>
        <h1>{store.name}</h1>
        <p>{store.description || `${store.businessType} store on NexaMarket`}</p>
        <div className="store-trust-badges">
          {reputation.businessVerified && <span className="store-trust-badge store-business-verified">Business verified</span>}
          <span className="store-trust-badge">Marketplace-approved seller</span>
        </div>
        <div className="store-reputation-grid" aria-label="Seller reputation">
          <div><strong>{reputation.verifiedReviewCount > 0 ? `★ ${Number(reputation.averageRating).toFixed(1)}/5` : 'No rating yet'}</strong><span>{reputation.verifiedReviewCount} verified-purchase {reputation.verifiedReviewCount === 1 ? 'review' : 'reviews'}</span></div>
          <div><strong>{reputation.deliveredOrderCount}</strong><span>Orders delivered</span></div>
          <div><strong>{store.products.length}</strong><span>Active products</span></div>
          <div><strong>{new Date(store.createdAt).toLocaleDateString('en-NG', { month: 'short', year: 'numeric' })}</strong><span>Seller since</span></div>
        </div>
        <p className="store-reputation-note">Ratings are calculated from approved reviews by customers with verified delivered purchases. No rating is displayed until verified feedback exists.</p>
      </div>
    </section>
    <section className="store-products">
      <div className="store-products-heading"><h2>Products from this store</h2><Link href="/products">Browse all products</Link></div>
      {store.products.length === 0 ? <div className="catalog-state"><h2>This store has no active products yet</h2><p>Check back soon for new listings.</p></div> : <div className="product-grid">
        {store.products.map((product: { id: string; name: string; price: string | number; stock: number; images: string[]; category?: { name: string } | null }) => <Link className="product-card" href={`/products/${product.id}`} key={product.id}>
          <div className="product-image">{product.images?.[0] ? <img src={product.images[0]} alt={product.name} loading="lazy" /> : <span>Product image</span>}</div>
          <div className="product-card-body">{product.category && <span className="product-category">{product.category.name}</span>}<h2>{product.name}</h2><strong className="product-price"><MoneyDisplay amount={product.price} /></strong><span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span></div>
        </Link>)}
      </div>}
    </section>
  </main>;
}
