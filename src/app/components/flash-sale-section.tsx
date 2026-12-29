import Image from 'next/image';
import Link from 'next/link';
import AddToCartButton from './add-to-cart-button';
import WishlistToggle from './wishlist-toggle';
import MoneyDisplay from './money-display';

type SaleProduct = {
  id: string;
  name: string;
  price: string | number;
  stock: number;
  images?: string[];
  vendor?: { name?: string; slug?: string };
  category?: { name?: string; slug?: string } | null;
};
type SaleItem = { id: string; salePrice: string | number; quantityRemaining: number; product: SaleProduct };
type Campaign = { id: string; title: string; description?: string | null; endsAt: string; items: SaleItem[] };

export default function FlashSaleSection({ campaigns }: { campaigns: Campaign[] }) {
  const active = campaigns.filter(campaign => campaign.items.length > 0);
  if (!active.length) return null;
  return <section className="home-section flash-sale-section" aria-label="Flash sales">
    {active.map(campaign => <div className="flash-sale-campaign" key={campaign.id}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">LIMITED-TIME PRICES</p>
          <h2>{campaign.title}</h2>
          {campaign.description && <p className="flash-sale-description">{campaign.description}</p>}
          <p className="flash-sale-expiry">Ends {new Date(campaign.endsAt).toLocaleString('en-NG',{dateStyle:'medium',timeStyle:'short'})}</p>
        </div>
      </div>
      <div className="product-grid">
        {campaign.items.map(item => {
          const product=item.product;
          const available=Math.max(0,Math.min(Number(product.stock||0),Number(item.quantityRemaining||0)));
          if(available<1)return null;
          return <article className="product-card flash-sale-card" key={item.id}>
            <Link className="product-card-main" href={`/products/${product.id}`}>
              <div className="product-image">
                {product.images?.[0] ? <Image src={product.images[0]} alt={product.name} width={320} height={320} loading="lazy" unoptimized /> : <span>Product image</span>}
                <span className="flash-sale-badge">FLASH SALE</span>
              </div>
              <div className="product-card-body">
                {product.category?.name && <span className="product-category">{product.category.name}</span>}
                <h2>{product.name}</h2>
                <p className="product-store">{product.vendor?.name || 'Marketplace seller'}</p>
                <strong className="product-price"><MoneyDisplay amount={item.salePrice} /></strong>
                <span className="flash-sale-original"><MoneyDisplay amount={product.price} /> regular price</span>
                <span className="product-availability">{available} sale unit(s) remaining</span>
              </div>
            </Link>
            <div className="product-card-actions">
              <AddToCartButton product={{ id: product.id, name: product.name, price: Number(item.salePrice), stock: available, image: product.images?.[0] ?? null, vendorName: product.vendor?.name ?? 'Marketplace seller', vendorSlug: product.vendor?.slug ?? '' }} />
              <WishlistToggle productId={product.id} />
            </div>
          </article>;
        })}
      </div>
    </div>)}
  </section>;
}
