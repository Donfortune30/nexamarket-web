import Link from 'next/link';
import AddToCartButton from './add-to-cart-button';
import WishlistToggle from './wishlist-toggle';
import MoneyDisplay from './money-display';

export type DiscoveryProduct = {
  id: string;
  name: string;
  price: string | number;
  promotionPrice?: string | number | null;
  promotionStartsAt?: string | null;
  promotionEndsAt?: string | null;
  stock: number;
  images?: string[];
  vendor?: { name?: string; slug?: string };
  category?: { name?: string; slug?: string } | null;
};

export default function ProductDiscoverySection({
  title,
  eyebrow,
  description,
  products,
  href = '/products',
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  products: DiscoveryProduct[];
  href?: string;
}) {
  if (!products.length) return null;
  return <section className="home-section" aria-label={title}>
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p style={{ margin: '7px 0 0', color: '#718096', fontSize: 13 }}>{description}</p>}
      </div>
      <Link className="text-link" href={href}>View all products <span aria-hidden="true">→</span></Link>
    </div>
    <div className="product-grid">
      {products.map(product => <article className="product-card" key={product.id}>
        <Link className="product-card-main" href={`/products/${product.id}`}>
          <div className="product-image">
            {product.images?.[0] ? <img src={product.images[0]} alt={product.name} loading="lazy" /> : <span>Product image</span>}
          </div>
          <div className="product-card-body">
            {product.category?.name && <span className="product-category">{product.category.name}</span>}
            <h2>{product.name}</h2>
            <p className="product-store">{product.vendor?.name || 'Marketplace seller'}</p>
            <strong className="product-price"><MoneyDisplay amount={product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt) <= new Date()) && (!product.promotionEndsAt || new Date(product.promotionEndsAt) > new Date()) ? product.promotionPrice! : product.price} /></strong>
            {product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt) <= new Date()) && (!product.promotionEndsAt || new Date(product.promotionEndsAt) > new Date()) && <del className="muted"><MoneyDisplay amount={product.price} /></del>}
            <span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
          </div>
        </Link>
        <div className="product-card-actions">
          <AddToCartButton product={{ id: product.id, name: product.name, price: Number(product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt) <= new Date()) && (!product.promotionEndsAt || new Date(product.promotionEndsAt) > new Date()) ? product.promotionPrice : product.price), stock: product.stock, image: product.images?.[0] ?? null, vendorName: product.vendor?.name ?? 'Marketplace seller', vendorSlug: product.vendor?.slug ?? '' }} />
          <WishlistToggle productId={product.id} />
        </div>
      </article>)}
    </div>
  </section>;
}
