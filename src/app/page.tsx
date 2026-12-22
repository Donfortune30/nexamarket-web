import Link from 'next/link';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../lib/api-url';
import NewsletterSignup from './components/newsletter-signup';
import ProductDiscoverySection, { type DiscoveryProduct } from './components/product-discovery-section';
import FlashSaleSection from './components/flash-sale-section';

type MarketplaceCategory = { id: string; name: string; slug: string; parentId?: string | null };

function categoryIcon(name: string) {
  const value = name.toLowerCase();
  if (/phone|electronic|computer|tech|gadget/.test(value)) return '📱';
  if (/fashion|cloth|shoe|wear/.test(value)) return '👕';
  if (/home|furniture|kitchen|living/.test(value)) return '🏠';
  if (/beauty|care|health|cosmetic/.test(value)) return '✨';
  if (/grocery|food|drink|market/.test(value)) return '🛍️';
  if (/sport|outdoor|fitness/.test(value)) return '⚽';
  return '🛒';
}


type FeaturedProduct = { id: string; name: string; description?: string | null; price: string | number; stock: number; images: string[]; vendor: { name: string; slug: string }; category?: { name: string; slug: string } | null };


type NavIconName = 'shop' | 'stores' | 'sell' | 'signin' | 'register' | 'cart' | 'wishlist' | 'account' | 'notifications';

function NavIcon({ name }: { name: NavIconName }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" focusable="false" {...common}>
    {name === 'shop' && <><path d="M3 9h18l-1.5-5h-15L3 9Z"/><path d="M5 9v11h14V9M9 20v-6h6v6M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></>}
    {name === 'stores' && <><path d="M3 10h18l-1.5-6h-15L3 10Z"/><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></>}
    {name === 'sell' && <><path d="M3 21V8l9-5 9 5v13"/><path d="M8 21v-7h8v7M3 10h18"/></>}
    {name === 'signin' && <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-6"/></>}
    {name === 'register' && <><circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M19 8v6M16 11h6"/></>}
    {name === 'wishlist' && <><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></>}
    {name === 'cart' && <><path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/><circle cx="10" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></>}
    {name === 'account' && <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>}
    {name === 'notifications' && <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>}
  </svg>;
}

export default async function Home() {
  const token = (await cookies()).get('nexa_session')?.value;
  let signedIn = false;
  let unreadCount = 0;
  if (token) {
    const [accountResponse, notificationResponse] = await Promise.all([
      fetch(`${getApiBaseUrl()}/api/v1/auth/me`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }).catch(() => null),
      fetch(`${getApiBaseUrl()}/api/v1/notifications`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' }).catch(() => null),
    ]);
    signedIn = Boolean(accountResponse?.ok);
    if (notificationResponse?.ok) { const data = await notificationResponse.json().catch(() => null); unreadCount = Number(data?.unreadCount || 0); }
  }
  let storeSettings = { storeName: 'NexaMarket', tagline: 'Discover products from independent sellers', description: null as string | null, logoUrl: null as string | null, announcement: null as string | null };
  try {
    const settingsResponse = await fetch(`${getApiBaseUrl()}/api/v1/store-settings`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
    if (settingsResponse.ok) storeSettings = { ...storeSettings, ...(await settingsResponse.json()) };
  } catch { /* Keep safe marketplace defaults if settings are temporarily unavailable. */ }
  let categories: MarketplaceCategory[] = [];
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/categories`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) categories = data.filter((item: MarketplaceCategory) => !item.parentId);
    }
  } catch { /* Category navigation remains empty rather than linking to guessed category slugs. */ }
  let featuredProducts: FeaturedProduct[] = [];
  let topDealProducts: DiscoveryProduct[] = [];
  let recommendedProducts: DiscoveryProduct[] = [];
  let newArrivalProducts: DiscoveryProduct[] = [];
  let specialOfferProducts: DiscoveryProduct[] = [];
  const loadDisplaySection = async (displaySection: 'NEW_ARRIVAL' | 'SPECIAL_OFFER') => {
    try {
      const url = new URL('/api/v1/products', getApiBaseUrl());
      url.searchParams.set('limit', '8');
      url.searchParams.set('displaySection', displaySection);
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data?.items) ? data.items.filter((item: DiscoveryProduct) => item.stock > 0).slice(0, 8) : [];
    } catch { return []; }
  };

  let flashSaleCampaigns: Array<{ id: string; title: string; description?: string | null; endsAt: string; items: Array<{ id: string; salePrice: string | number; quantityRemaining: number; product: FeaturedProduct }> }> = [];
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/merchandising/featured`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json();
      featuredProducts = Array.isArray(data) ? data.map((placement: { product?: FeaturedProduct }) => placement.product).filter((product: FeaturedProduct | undefined): product is FeaturedProduct => Boolean(product)).slice(0, 8) : [];
    }
  } catch {
    featuredProducts = [];
  }
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/merchandising/flash-sales`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json();
      flashSaleCampaigns = Array.isArray(data) ? data : [];
    }
  } catch { flashSaleCampaigns = []; }
  if (signedIn && token) {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/v1/merchandising/recommendations`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok) {
        const data = await response.json();
        recommendedProducts = Array.isArray(data?.items) ? data.items.slice(0, 8) : [];
      }
    } catch { recommendedProducts = []; }
  }
  try {
    const url = new URL('/api/v1/products', getApiBaseUrl());
    url.searchParams.set('limit', '8');
    url.searchParams.set('sort', 'price_asc');
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      const data = await response.json();
      topDealProducts = Array.isArray(data?.items) ? data.items.filter((item: DiscoveryProduct) => item.stock > 0).slice(0, 8) : [];
    }
  } catch { topDealProducts = []; }
  [newArrivalProducts, specialOfferProducts] = await Promise.all([loadDisplaySection('NEW_ARRIVAL'), loadDisplaySection('SPECIAL_OFFER')]);
  const featuredIds = new Set(featuredProducts.map(product => product.id));
  topDealProducts = topDealProducts.filter(product => !featuredIds.has(product.id));
  return (
    <>
      <header className="topbar site-header">
        <Link className="brand" href="/" aria-label={`${storeSettings.storeName} home`}>{storeSettings.storeName}</Link>
        <nav className="nav site-nav" aria-label="Main navigation">
          <Link href="/products" aria-label="Shop products" title="Shop"><NavIcon name="shop" /><span className="nav-label">Shop</span></Link>
          <Link href="/stores" aria-label="Browse stores" title="Stores"><NavIcon name="stores" /><span className="nav-label">Stores</span></Link>
          <Link href="/vendor" aria-label="Become a seller" title="Become a seller"><NavIcon name="sell" /><span className="nav-label">Become a seller</span></Link>
          {signedIn ? <Link href="/account" aria-label="My account" title="My account"><NavIcon name="account" /><span className="nav-label">My account</span></Link> : <Link href="/login" aria-label="Sign in" title="Sign in"><NavIcon name="signin" /><span className="nav-label">Sign in</span></Link>}
          {signedIn && <Link href="/notifications" aria-label={`Notifications, ${unreadCount} unread`} title="Notifications"><span className="nav-notification-icon"><NavIcon name="notifications" />{unreadCount > 0 && <span className="nav-unread-count">{unreadCount > 99 ? "99+" : unreadCount}</span>}</span><span className="nav-label">Notifications</span></Link>}
          <Link className="nav-cta" href="/register" aria-label="Create account" title="Create account"><NavIcon name="register" /><span className="nav-label">Create account</span></Link>
          <Link href="/wishlist" aria-label="Wishlist" title="Wishlist"><NavIcon name="wishlist" /><span className="nav-label">Wishlist</span></Link>
          <Link href="/cart" aria-label="Shopping cart" title="Cart"><NavIcon name="cart" /><span className="nav-label">Cart</span></Link>
        </nav>
        <nav className="mobile-top-actions" aria-label="Account and cart">
          <Link href="/cart" aria-label="Shopping cart"><NavIcon name="cart" /><span>Cart</span></Link>
          {signedIn ? <Link href="/account" aria-label="My account"><NavIcon name="account" /><span>Account</span></Link> : <Link href="/register" aria-label="Create account"><NavIcon name="register" /><span>Create account</span></Link>}
        </nav>
      </header>

      <nav className="mobile-bottom-nav" aria-label="Main marketplace navigation">
        <Link href="/products"><NavIcon name="shop" /><span>Shop</span></Link>
        <Link href="/cart" aria-label="Shopping cart"><NavIcon name="cart" /><span>Cart</span></Link>
        <Link href="/wishlist"><NavIcon name="wishlist" /><span>Wishlist</span></Link>
        {signedIn ? <Link href="/account"><NavIcon name="account" /><span>Account</span></Link> : <Link href="/login"><NavIcon name="signin" /><span>Sign in</span></Link>}
        <Link href="/vendor"><NavIcon name="sell" /><span>Sell</span></Link>
      </nav>

      <main className="shell home-shell">
        <section className="hero home-hero">
          {storeSettings.announcement && <p className="hero-kicker">{storeSettings.announcement}</p>}
          <p className="hero-kicker">ONE MARKETPLACE. MANY POSSIBILITIES.</p>
          <h1>Good finds. Great stores. All in one place.</h1>
          <p>{storeSettings.description || storeSettings.tagline || "Discover products from independent Nigerian businesses, explore different stores and shop with confidence."}</p>
          <div className="hero-actions">
            <Link className="button" href="/products">Explore marketplace</Link>
            <Link className="hero-secondary" href="/vendor">Start selling <span aria-hidden="true">→</span></Link>
          </div>
          <div className="hero-note"><span aria-hidden="true">✓</span> A simpler way to discover and shop from multiple sellers</div>
        </section>

        <ProductDiscoverySection
          title="Featured products"
          eyebrow="DISCOVER SOMETHING NEW"
          description="Fresh listings from approved marketplace sellers."
          products={featuredProducts}
        />
        <ProductDiscoverySection title="New arrivals" eyebrow="JUST ADDED BY OUR SELLERS" description="Discover products sellers have selected for their new-arrival collections." products={newArrivalProducts} href="/products?displaySection=NEW_ARRIVAL" />
        <ProductDiscoverySection title="Special offers" eyebrow="SELLER PROMOTIONS" description="Explore products sellers have placed in their special-offer collections." products={specialOfferProducts} href="/products?displaySection=SPECIAL_OFFER" />
        <FlashSaleSection campaigns={flashSaleCampaigns} />
        <ProductDiscoverySection
          title="Recommended for you"
          eyebrow="BASED ON YOUR SHOPPING ACTIVITY"
          description="Products from categories you have purchased, with popular marketplace picks when needed."
          products={recommendedProducts}
        />
        <ProductDiscoverySection
          title="Top deals"
          eyebrow="GREAT VALUE FINDS"
          description="Browse lower-priced products currently available from marketplace sellers."
          products={topDealProducts}
        />

        <section className="home-section" aria-labelledby="category-heading">
          <div className="section-heading">
            <div><p className="eyebrow">FIND WHAT YOU NEED</p><h2 id="category-heading">Shop by category</h2></div>
            <Link className="text-link" href="/products">View marketplace <span aria-hidden="true">→</span></Link>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <Link className="category-card" href={`/products?category=${encodeURIComponent(category.slug)}`} key={category.id}>
                <span className="category-icon" aria-hidden="true">{categoryIcon(category.name)}</span>
                <span className="category-copy"><strong>{category.name}</strong><small>Browse products in this category</small></span>
                <span className="category-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
            {categories.length === 0 && <p className="catalog-state">Categories will appear here when the marketplace catalogue is available.</p>}
          </div>
        </section>

        <section className="home-section audience-section" aria-labelledby="audience-heading">
          <div className="section-heading"><div><p className="eyebrow">MADE FOR EVERY SIDE OF COMMERCE</p><h2 id="audience-heading">Your marketplace, your way</h2></div></div>
          <div className="audience-grid">
            <article className="audience-card customer-card">
              <span className="audience-icon" aria-hidden="true">🛒</span>
              <h3>For shoppers</h3>
              <p>Explore stores, discover products and keep your shopping activity together in one account.</p>
              <Link href="/register">Create a customer account <span aria-hidden="true">→</span></Link>
            </article>
            <article className="audience-card vendor-card">
              <span className="audience-icon" aria-hidden="true">🏪</span>
              <h3>For businesses</h3>
              <p>Bring your business online and prepare to manage your products, stock and customer orders.</p>
              <Link href="/vendor">Explore the vendor workspace <span aria-hidden="true">→</span></Link>
            </article>
          </div>
        </section>
      </main>

      <NewsletterSignup />
      <footer className="footer site-footer">
        <Link className="brand footer-brand" href="/">NEXA<span>MARKET</span></Link>
        <p>{storeSettings.tagline || "One marketplace. Thousands of possibilities."}</p>
        <div className="footer-links"><Link href="/products">Shop</Link><Link href="/vendor">Become a seller</Link><Link href="/login">Sign in</Link></div>
        <small>© {new Date().getFullYear()} NexaMarket. All rights reserved.</small>
      </footer>
    </>
  );
}
