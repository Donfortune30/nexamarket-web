import Link from 'next/link';
import { notFound } from 'next/navigation';
import WishlistToggle from '../../components/wishlist-toggle';
import AddToCartButton from '../../components/add-to-cart-button';
import MoneyDisplay from '../../components/money-display';
import ProductReviewSection from '../../components/product-review-section';

export const dynamic = 'force-dynamic';


export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const catalogueUrl = new URL('https://lehjexrkqzqrexkwcgkwcgks.supabase.co/functions/v1/public-catalogue');
  catalogueUrl.searchParams.set('id', id);
  const response = await fetch(catalogueUrl, { cache: 'no-store', signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (response?.status === 404) notFound();
  if (!response?.ok) throw new Error('Unable to load this product.');
  const payload = await response.json();
  const product = payload?.item;
  if (!product) notFound();

  return <main className="catalog-page">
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
