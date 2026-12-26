import Link from 'next/link';
import { notFound } from 'next/navigation';
import WishlistToggle from '../../components/wishlist-toggle';
import ProductCompareButton from '../../components/product-compare-button';
import AddToCartButton from '../../components/add-to-cart-button';
import MoneyDisplay from '../../components/money-display';
import ProductReviewSection from '../../components/product-review-section';
import ProductQuestionSection from '../../components/product-question-section';
import BackInStockButton from './back-in-stock-button';
import PriceDropAlertButton from '../../components/price-drop-alert-button';
import ProductDiscoverySection, { type DiscoveryProduct } from '../../components/product-discovery-section';
import ProductPurchasePanel from '../../components/product-purchase-panel';
import { getApiBaseUrl } from '../../../lib/api-url';

export const dynamic = 'force-dynamic';

type ProductSeoRecord = {
  id: string; name: string; description?: string | null; price: string | number;
  promotionPrice?: string | number | null; promotionStartsAt?: string | null; promotionEndsAt?: string | null;
  currency?: string; images?: string[]; stock: number; createdAt?: string;
  vendor?: { name: string; slug: string };
  category?: { name: string; slug: string } | null;
};

const PUBLIC_CATALOGUE_URL = 'https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/public-catalogue';

async function loadProduct(id: string): Promise<ProductSeoRecord | null> {
  if (!id || id.length > 128) return null;
  const url = new URL(PUBLIC_CATALOGUE_URL);
  url.searchParams.set('id', id);
  const response = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
    headers: { Accept: 'application/json' },
  }).catch(() => null);
  if (!response?.ok) return null;
  const data: unknown = await response.json().catch(() => null);
  if (!data || typeof data !== 'object' || !('item' in data)) return null;
  const item = (data as { item?: unknown }).item;
  if (!item || typeof item !== 'object' || !('id' in item) || !('name' in item)) return null;
  return item as ProductSeoRecord;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) return { title: 'Product not found', robots: { index: false, follow: false } };
  const description = (product.description || `Shop ${product.name} from ${product.vendor?.name || 'an independent NexaMarket store'}.`).slice(0, 160);
  const canonical = `/products/${encodeURIComponent(product.id)}`;
  return {
    title: product.name,
    description,
    alternates: { canonical },
    openGraph: {
      type: 'website',
      title: product.name,
      description,
      url: canonical,
      images: product.images?.[0] ? [{ url: product.images[0], alt: product.name }] : [],
    },
    twitter: {
      card: product.images?.[0] ? 'summary_large_image' : 'summary',
      title: product.name,
      description,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}


export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound();

  let similarProducts: DiscoveryProduct[] = [];
  if (product.category?.slug) {
    try {
      const url = new URL('/api/v1/products', getApiBaseUrl());
      url.searchParams.set('category', product.category.slug);
      url.searchParams.set('limit', '9');
      url.searchParams.set('sort', 'newest');
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (response.ok) {
        const data = await response.json();
        similarProducts = Array.isArray(data?.items)
          ? data.items.filter((item: DiscoveryProduct) => item.id !== product.id && item.stock > 0).slice(0, 8)
          : [];
      }
    } catch { similarProducts = []; }
  }

  return <main className="catalog-page">\n    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description || undefined,
      image: product.images?.length ? product.images : undefined,
      sku: product.id,
      category: product.category?.name || undefined,
      offers: {
        '@type': 'Offer',
        seller: product.vendor?.name ? { '@type': 'Organization', name: product.vendor.name } : undefined,
        priceCurrency: product.currency || 'NGN',
        price: Number(product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= Date.now()) && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > Date.now()) ? product.promotionPrice : product.price).toFixed(2),
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url: `https://nexamarket-web.onrender.com/products/${encodeURIComponent(product.id)}`,
      },
    }).replace(/</g, '\\u003c') }} />

    <header className="catalog-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/products">All products</Link><Link href="/account">My account</Link></nav></header>
    <div className="product-detail nexa-product-detail">
      <ProductPurchasePanel
        images={product.images || []}
        product={{
          id: product.id,
          name: product.name,
          price: Number(product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= Date.now()) && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > Date.now()) ? product.promotionPrice : product.price),
          stock: product.stock,
          image: product.images?.[0] ?? null,
          vendorName: product.vendor?.name ?? 'Marketplace seller',
          vendorSlug: product.vendor?.slug ?? '',
        }}
      />
      <section className="product-detail-info nexa-product-info">
        <p className="eyebrow">{product.category?.name || 'NEXAMARKET PRODUCT'}</p>
        <h1>{product.name}</h1>
        <p className="product-detail-store">Sold by <strong>{product.vendor?.name || 'Marketplace seller'}</strong></p>
        {(() => { const now = Date.now(); const active = product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= now) && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > now); return <div className="nexa-price-summary"><strong className="product-detail-price"><MoneyDisplay amount={active ? product.promotionPrice! : product.price} /></strong>{active && <del className="muted"><MoneyDisplay amount={product.price} /></del>}</div>; })()}
        <div className="nexa-product-description-block">
          <h2>Product details</h2>
          <p className="product-detail-description">{product.description || 'Product details have not been added yet.'}</p>
        </div>
        <div className="nexa-product-secondary-actions">
          <WishlistToggle productId={product.id} />
          <PriceDropAlertButton productId={product.id} />
          <ProductCompareButton productId={product.id} />
          {product.stock <= 0 && <BackInStockButton productId={product.id} />}
        </div>
      </section>
    </div>
    <ProductReviewSection productId={product.id} />
    <ProductQuestionSection productId={product.id} />
    <ProductDiscoverySection
      title="Similar products"
      eyebrow="MORE TO EXPLORE"
      description={product.category?.name ? `More products in ${product.category.name}.` : 'More products you may like.'}
      products={similarProducts}
    />
  </main>;
}
