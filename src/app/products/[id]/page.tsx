import Link from 'next/link';
import { notFound } from 'next/navigation';
import WishlistToggle from '../../components/wishlist-toggle';
import AddToCartButton from '../../components/add-to-cart-button';
import MoneyDisplay from '../../components/money-display';
import ProductReviewSection from '../../components/product-review-section';

export const dynamic = 'force-dynamic';

type ProductSeoRecord = {
  id: string; name: string; description?: string | null; price: string | number;
  currency?: string; images?: string[]; stock: number; createdAt?: string;
  vendor?: { name: string; slug: string };
  category?: { name: string; slug: string } | null;
};

async function loadProduct(id: string): Promise<ProductSeoRecord | null> {
  const url = new URL('https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/public-catalogue');
  url.searchParams.set('id', id);
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!response?.ok) return null;
  const payload = await response.json();
  return payload?.item ?? null;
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
        price: Number(product.price).toFixed(2),
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url: `https://nexamarket-web.onrender.com/products/${encodeURIComponent(product.id)}`,
      },
    }).replace(/</g, '\\u003c') }} />

    <header className="catalog-header"><Link className="brand" href="/">NEXA<span>MARKET</span></Link><nav><Link href="/products">All products</Link><Link href="/account">My account</Link></nav></header>
    <div className="product-detail">
      <div className="product-detail-image">
        {product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <span>Product image</span>}
      </div>
      <section className="product-detail-info">
        <p className="eyebrow">{product.category?.name || 'NEXAMARKET PRODUCT'}</p>
        <h1>{product.name}</h1>
        <p className="product-detail-store">Sold by {product.vendor?.name}</p>
        <strong className="product-detail-price"><MoneyDisplay amount={product.price} /></strong>
        <p className="product-detail-description">{product.description || 'Product details have not been added yet.'}</p>
        <p className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? `${product.stock} available` : 'Currently out of stock'}</p>
        <div className="product-detail-actions"><AddToCartButton product={{ id: product.id, name: product.name, price: Number(product.price), stock: product.stock, image: product.images?.[0] ?? null, vendorName: product.vendor?.name ?? "Marketplace seller", vendorSlug: product.vendor?.slug ?? "" }} /><WishlistToggle productId={product.id} /><Link className="button" href="/products">Continue shopping</Link></div>
      </section>
    </div>
    <ProductReviewSection productId={product.id} />
  </main>;
}
