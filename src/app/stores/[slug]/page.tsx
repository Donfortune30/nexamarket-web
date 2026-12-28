import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { getApiBaseUrl } from '../../../lib/api-url';
import MoneyDisplay from '../../components/money-display';

export const dynamic = 'force-dynamic';

type StoreProductRecord = {
  id: string;
  name: string;
  displaySection: 'STANDARD' | 'NEW_ARRIVAL' | 'SPECIAL_OFFER';
  images?: string[];
  price: string | number;
  stock: number;
  promotionPrice?: string | number | null;
  promotionStartsAt?: string | null;
  promotionEndsAt?: string | null;
  category?: { name: string } | null;
};

type StoreSeoRecord = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  businessType?: string | null;
  createdAt: string;
  products?: StoreProductRecord[];
  activeProductCount?: number;
  reputation?: {
    averageRating: number;
    verifiedReviewCount: number;
    deliveredOrderCount: number;
    businessVerified: boolean;
  };
};

const loadStore = cache(async (slug: string): Promise<StoreSeoRecord | null> => {
  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/vendors/${encodeURIComponent(slug)}`,
    { cache: 'no-store', signal: AbortSignal.timeout(10000) },
  ).catch(() => null);
  if (response?.status === 404) return null;
  if (!response?.ok) throw new Error('Unable to load this store.');
  return await response.json();
});

function storeDescription(store: StoreSeoRecord) {
  return (store.description || `${store.name} is a ${store.businessType || 'seller'} store on NexaMarket. Discover its marketplace listings.`)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let store: StoreSeoRecord | null;
  try {
    store = await loadStore(slug);
  } catch {
    return {};
  }
  if (!store) return { title: 'Store not found', robots: { index: false, follow: false } };

  const title = `${store.name} Store`;
  const description = storeDescription(store);
  const canonical = `/stores/${encodeURIComponent(store.slug || slug)}`;
  const image = store.products?.find(product => product.images?.[0])?.images?.[0];

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      images: image ? [{ url: image, alt: `${store.name} store products` }] : [],
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image] : [],
    },
  };
}

export default async function StorePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await loadStore(slug);
  if (!store) notFound();

  const products = Array.isArray(store.products) ? store.products : [];
  const regularProducts = products.filter(product => product.displaySection === 'STANDARD');
  const newArrivalProducts = products.filter(product => product.displaySection === 'NEW_ARRIVAL');
  const specialOfferProducts = products.filter(product => product.displaySection === 'SPECIAL_OFFER');
  const renderProducts = (items: StoreProductRecord[]) => items.length === 0
    ? <div className="catalog-state"><p>No products in this section yet. Check back soon.</p></div>
    : <div className="product-grid">{items.map(product => {
        const now = Date.now();
        const promotionActive = product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= now) && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > now);
        return <Link className="product-card" href={`/products/${product.id}`} key={product.id}>
          <div className="product-image">{product.images?.[0] ? <Image src={product.images[0]} alt={product.name} width={640} height={480} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw" unoptimized loading="lazy" /> : <span>Product image</span>}</div>
          <div className="product-card-body">{product.category && <span className="product-category">{product.category.name}</span>}<h2>{product.name}</h2><strong className="product-price"><MoneyDisplay amount={promotionActive && product.promotionPrice != null ? product.promotionPrice : product.price} /></strong>{promotionActive && <del className="muted"><MoneyDisplay amount={product.price} /></del>}<span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span></div>
        </Link>;
      })}</div>;

  const reputation = store.reputation ?? { averageRating: 0, verifiedReviewCount: 0, deliveredOrderCount: 0, businessVerified: false };
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: store.name,
    description: storeDescription(store),
    url: `https://nexamarket-web.onrender.com/stores/${encodeURIComponent(store.slug || slug)}`,
    image: products.find(product => product.images?.[0])?.images?.[0],
    aggregateRating: reputation.verifiedReviewCount > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: Number(reputation.averageRating).toFixed(1),
      reviewCount: reputation.verifiedReviewCount,
      bestRating: 5,
      worstRating: 1,
    } : undefined,
  };

  return <main className="catalog-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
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
          <div><strong>{store.activeProductCount ?? products.length}</strong><span>Active products</span></div>
          <div><strong>{new Date(store.createdAt).toLocaleDateString('en-NG', { month: 'short', year: 'numeric' })}</strong><span>Seller since</span></div>
        </div>
        <p className="store-reputation-note">Ratings are calculated from approved reviews by customers with verified delivered purchases. No rating is displayed until verified feedback exists.</p>
      </div>
    </section>
    <section className="store-products">
      <div className="store-products-heading"><h2>Regular listings</h2><Link href="/products?displaySection=STANDARD">Browse regular listings</Link></div>
      {renderProducts(regularProducts)}
    </section>
    <section className="store-products">
      <div className="store-products-heading"><h2>New arrivals</h2><Link href="/products?displaySection=NEW_ARRIVAL">Browse new arrivals</Link></div>
      {renderProducts(newArrivalProducts)}
    </section>
    <section className="store-products">
      <div className="store-products-heading"><h2>Special offers</h2><Link href="/products?displaySection=SPECIAL_OFFER">Browse special offers</Link></div>
      {renderProducts(specialOfferProducts)}
    </section>
  </main>;
}
