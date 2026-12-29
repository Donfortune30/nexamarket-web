import Image from 'next/image';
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
  averageRating?: number | string | null;
  rating?: number | string | null;
  reviewCount?: number | null;
  _count?: { reviews?: number };
};

function promotionIsActive(product: DiscoveryProduct, now: number) {
  return product.promotionPrice != null
    && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= now)
    && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > now);
}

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
  const now = Date.now();

  return <section className="home-section home-product-section" aria-label={title}>
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p className="home-product-description">{description}</p>}
      </div>
      <Link className="text-link" href={href}>View all <span aria-hidden="true">→</span></Link>
    </div>
    <div className="product-grid home-product-grid">
      {products.map(product => {
        const activePromotion = promotionIsActive(product, now);
        const effectivePrice = activePromotion ? product.promotionPrice! : product.price;
        const originalPrice = Number(product.price);
        const salePrice = Number(effectivePrice);
        const discount = activePromotion && originalPrice > salePrice
          ? Math.round((1 - salePrice / originalPrice) * 100)
          : 0;
        const rating = Number(product.averageRating ?? product.rating ?? 0);
        const reviewCount = Number(product.reviewCount ?? product._count?.reviews ?? 0);

        return <article className="product-card home-product-card" key={product.id}>
          <Link className="product-card-main" href={`/products/${product.id}`} aria-label={`View ${product.name}`}>
            <div className="product-image home-product-image">
              {product.images?.[0] ? <Image src={product.images[0]} alt={product.name} width={320} height={320} loading="lazy" unoptimized /> : <span>Image coming soon</span>}
              {discount > 0 && <span className="home-product-discount">{discount}% OFF</span>}
            </div>
            <div className="product-card-body home-product-card-body">
              {product.category?.name && <span className="product-category">{product.category.name}</span>}
              <h2 title={product.name}>{product.name}</h2>
              <div className="home-product-rating" aria-label={reviewCount > 0 ? `${rating.toFixed(1)} out of 5, ${reviewCount} reviews` : 'No reviews yet'}>
                <span className={reviewCount > 0 ? 'home-product-stars' : 'home-product-stars is-empty'} aria-hidden="true">{'★★★★★'}</span>
                <span>{reviewCount > 0 ? `(${reviewCount.toLocaleString('en-NG')})` : 'New'}</span>
              </div>
              <div className="home-product-price-row">
                <strong className="product-price"><MoneyDisplay amount={effectivePrice} /></strong>
                {discount > 0 && <del className="home-product-old-price"><MoneyDisplay amount={product.price} /></del>}
              </div>
              <span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? 'In stock' : 'Out of stock'}</span>
            </div>
          </Link>
          <div className="product-card-actions home-product-actions">
            <AddToCartButton product={{ id: product.id, name: product.name, price: Number(effectivePrice), stock: product.stock, image: product.images?.[0] ?? null, vendorName: product.vendor?.name ?? 'Marketplace seller', vendorSlug: product.vendor?.slug ?? '' }} />
            <WishlistToggle productId={product.id} />
          </div>
        </article>;
      })}
    </div>
  </section>;
}
