'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FormEvent, KeyboardEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import WishlistToggle from '../components/wishlist-toggle';
import ProductCompareButton from '../components/product-compare-button';
import AddToCartButton from '../components/add-to-cart-button';
import MoneyDisplay from '../components/money-display';
import { useMarketplacePreferences } from '../components/marketplace-preferences';

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  name: string;
  description?: string | null;
  price: string | number;
  promotionPrice?: string | number | null;
  promotionStartsAt?: string | null;
  promotionEndsAt?: string | null;
  stock: number;
  images: string[];
  vendor: { name: string; slug: string };
  category?: { name: string; slug: string } | null;
};
type Result = { items: Product[]; page: number; pages: number; total: number; searchMode?: 'EXACT' | 'FUZZY_FALLBACK' };


export default function ProductCatalog() {
  const { t, displayCurrency, toBaseAmount } = useMarketplacePreferences();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [displaySection, setDisplaySection] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [searchMode, setSearchMode] = useState<'EXACT' | 'FUZZY_FALLBACK'>('EXACT');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get('q') || '';
    const initialCategory = params.get('category') || '';
    const initialMinPrice = params.get('minPrice') || '';
    const initialMaxPrice = params.get('maxPrice') || '';
    const initialInStockOnly = params.get('inStockOnly') === 'true';
    const requestedDisplaySection = params.get('displaySection') || '';
    const initialDisplaySection = ['STANDARD', 'NEW_ARRIVAL', 'SPECIAL_OFFER'].includes(requestedDisplaySection) ? requestedDisplaySection : '';
    const requestedSort = params.get('sort') || 'newest';
    const initialSort = ['newest', 'price_asc', 'price_desc'].includes(requestedSort) ? requestedSort : 'newest';
    const requestedPage = Number.parseInt(params.get('page') || '1', 10);
    const initialPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 10000) : 1;
    setQuery(initialQuery);
    setSubmittedQuery(initialQuery);
    setMinPrice(initialMinPrice);
    setMaxPrice(initialMaxPrice);
    setInStockOnly(initialInStockOnly);
    setDisplaySection(initialDisplaySection);
    setSort(initialSort);
    setPage(initialPage);
    fetch('/api/categories').then(r => {
      if (!r.ok) throw new Error('Unable to load categories.');
      return r.json();
    }).then(data => {
      if (!active || !Array.isArray(data)) return;
      setCategories(data);
      if (initialCategory && data.some((item: Category) => item.slug === initialCategory)) {
        setCategory(initialCategory);
      }
    }).catch(() => { if (active) setCategories([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setSuggestions([]);
      setSuggestionsOpen(false);
      setSuggestionsLoading(false);
      setActiveSuggestion(-1);
      return;
    }

    const controller = new AbortController();
    setSuggestionsOpen(false);
    setSuggestionsLoading(false);
    const timer = window.setTimeout(async () => {
      setSuggestionsLoading(true);
      try {
        const params = new URLSearchParams({ q: term, page: '1', limit: '5', sort: 'newest' });
        const response = await fetch(`/api/products?${params.toString()}`, { signal: controller.signal });
        const data: Result & { message?: string } = await response.json();
        if (!response.ok) throw new Error(data.message || 'Search suggestions are unavailable.');
        setSuggestions(Array.isArray(data.items) ? data.items : []);
        setSuggestionsOpen(document.activeElement?.id === 'product-search');
        setActiveSuggestion(-1);
      } catch {
        if (!controller.signal.aborted) {
          setSuggestions([]);
          setSuggestionsOpen(false);
        }
      } finally {
        if (!controller.signal.aborted) setSuggestionsLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (submittedQuery) params.set('q', submittedQuery);
    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (inStockOnly) params.set('inStockOnly', 'true');
    if (displaySection) params.set('displaySection', displaySection);
    if (sort !== 'newest') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));
    const queryString = params.toString();
    const nextUrl = queryString ? `/products?${queryString}` : '/products';
    window.history.replaceState(window.history.state, '', nextUrl);
  }, [submittedQuery, category, minPrice, maxPrice, inStockOnly, displaySection, sort, page]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError('');
      const params = new URLSearchParams({ page: String(page), limit: '20', sort });
      if (submittedQuery) params.set('q', submittedQuery);
      if (category) params.set('category', category);
      if (minPrice) {
        const basePrice = toBaseAmount(minPrice);
        if (Number.isFinite(basePrice)) params.set('minPrice', basePrice.toFixed(2));
      }
      if (maxPrice) {
        const basePrice = toBaseAmount(maxPrice);
        if (Number.isFinite(basePrice)) params.set('maxPrice', basePrice.toFixed(2));
      }
      if (inStockOnly) params.set('inStockOnly', 'true');
      if (displaySection) params.set('displaySection', displaySection);
      try {
        const response = await fetch(`/api/products?${params.toString()}`, { signal: controller.signal });
        const data: Result & { message?: string } = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load products.');
        setProducts(data.items ?? []);
        setPages(data.pages ?? 1);
        setTotal(data.total ?? 0);
        setSearchMode(data.searchMode === 'FUZZY_FALLBACK' ? 'FUZZY_FALLBACK' : 'EXACT');
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : 'Unable to load products.');
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [page, submittedQuery, category, minPrice, maxPrice, inStockOnly, displaySection, sort, toBaseAmount]);

  function handleSuggestionKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!suggestionsOpen || suggestions.length === 0) {
      if (event.key === 'Escape') setSuggestionsOpen(false);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveSuggestion(current => Math.min(current + 1, suggestions.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveSuggestion(current => Math.max(current - 1, 0));
    } else if (event.key === 'Enter' && activeSuggestion >= 0) {
      event.preventDefault();
      router.push(`/products/${suggestions[activeSuggestion].id}`);
      setSuggestionsOpen(false);
    } else if (event.key === 'Escape') {
      setSuggestionsOpen(false);
      setActiveSuggestion(-1);
    }
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSubmittedQuery(query.trim());
    setSuggestionsOpen(false);
    setActiveSuggestion(-1);
  }

  return <section className="catalog-content">
    <form className="catalog-search" onSubmit={search}>
      <label className="field-optional" htmlFor="product-search">{t('searchProductsLabel')}</label>
      <div className="catalog-search-input-wrap">
        <input
          id="product-search"
          type="search"
          value={query}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={suggestionsOpen && suggestions.length > 0}
          aria-controls="product-search-suggestions"
          aria-activedescendant={activeSuggestion >= 0 ? `product-suggestion-${activeSuggestion}` : undefined}
          onFocus={() => { if (suggestions.length > 0) setSuggestionsOpen(true); }}
          onBlur={() => window.setTimeout(() => { if (document.activeElement?.id !== 'product-search') setSuggestionsOpen(false); }, 150)}
          onKeyDown={handleSuggestionKeyDown}
          onChange={e => { setQuery(e.target.value); setActiveSuggestion(-1); }}
          placeholder={t("searchProducts")}
        />
        {suggestionsLoading && <span className="catalog-search-loading" role="status">Searching…</span>}
        {suggestionsOpen && suggestions.length > 0 && <ul className="catalog-search-suggestions" id="product-search-suggestions" role="listbox">
          {suggestions.map((product, index) => <li id={`product-suggestion-${index}`} role="option" aria-selected={activeSuggestion === index} key={product.id}>
            <Link href={`/products/${product.id}`} onClick={() => setSuggestionsOpen(false)}>
              {product.images?.[0] ? <Image src={product.images[0]} alt="" width={48} height={48} sizes="48px" unoptimized loading="lazy" /> : <span className="catalog-suggestion-image-placeholder" />}
              <span className="catalog-suggestion-details"><strong>{product.name}</strong><small>{product.category?.name || product.vendor?.name || 'Marketplace product'}</small></span>
              <strong className="catalog-suggestion-price"><MoneyDisplay amount={product.price} /></strong>
            </Link>
          </li>)}
        </ul>}
      </div>
      <button type="submit">{t('search')}</button>
    </form>

    <div className="catalog-controls">
      <label>{t('category')}
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
          <option value="">{t('allCategories')}</option>
          {categories.map(item => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      <label>Storefront section
        <select value={displaySection} onChange={e => { setDisplaySection(e.target.value); setPage(1); }}>
          <option value="">All listings</option>
          <option value="STANDARD">Regular listings</option>
          <option value="NEW_ARRIVAL">New arrivals</option>
          <option value="SPECIAL_OFFER">Special offers</option>
        </select>
      </label>
      <label>Minimum price ({displayCurrency})
        <input type="number" min="0" step="0.01" inputMode="decimal" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1); }} placeholder="No minimum" />
      </label>
      <label>Maximum price ({displayCurrency})
        <input type="number" min="0" step="0.01" inputMode="decimal" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1); }} placeholder="No maximum" />
      </label>
      <label className="catalog-stock-filter">
        <input type="checkbox" checked={inStockOnly} onChange={e => { setInStockOnly(e.target.checked); setPage(1); }} />
        In-stock products only
      </label>
      <label>{t('sortBy')}
        <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
          <option value="newest">{t('newest')}</option>
          <option value="price_asc">{t('priceLowHigh')}</option>
          <option value="price_desc">{t('priceHighLow')}</option>
        </select>
      </label>
      <span className="catalog-count">{total} {t(total === 1 ? 'product' : 'products')}</span>
    </div>

    {error && <p className="catalog-error" role="alert">{error}</p>}
    {searchMode === 'FUZZY_FALLBACK' && <p className="catalog-search-fallback" role="status">No exact matches found. Showing the closest product matches instead.</p>}
    {loading ? <div className="catalog-state" role="status">{t('loadingProducts')}</div> : products.length === 0 ? (
      <div className="catalog-state"><h2>{t('noProducts')}</h2><p>{t('tryAnotherSearch')}</p></div>
    ) : (
      <div className="product-grid">
        {products.map(product => <article className="product-card" key={product.id}>
          <Link className="product-card-main" href={`/products/${product.id}`}>
            <div className="product-image">
              {product.images?.[0] ? <Image src={product.images[0]} alt={product.name} width={640} height={480} sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw" unoptimized loading="lazy" /> : <span>{t('productImage')}</span>}
            </div>
            <div className="product-card-body">
              {product.category && <span className="product-category">{product.category.name}</span>}
              <h2>{product.name}</h2>
              <p className="product-store">{product.vendor?.name}</p>
              {(() => { const now = Date.now(); const active = product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= now) && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > now); return <><strong className="product-price"><MoneyDisplay amount={active ? product.promotionPrice! : product.price} /></strong>{active && <del className="muted"><MoneyDisplay amount={product.price} /></del>}</>; })()}
              <span className={product.stock > 0 ? 'product-availability' : 'product-soldout'}>{product.stock > 0 ? t('inStock') : t('outOfStock')}</span>
            </div>
          </Link>
          <div className="product-card-actions"><AddToCartButton product={{ id: product.id, name: product.name, price: Number(product.promotionPrice != null && (!product.promotionStartsAt || new Date(product.promotionStartsAt).getTime() <= Date.now()) && (!product.promotionEndsAt || new Date(product.promotionEndsAt).getTime() > Date.now()) ? product.promotionPrice : product.price), stock: product.stock, image: product.images?.[0] ?? null, vendorName: product.vendor?.name ?? "Marketplace seller", vendorSlug: product.vendor?.slug ?? "" }} /><WishlistToggle productId={product.id} /><ProductCompareButton productId={product.id} /></div>
        </article>)}
      </div>
    )}

    {!loading && pages > 1 && <div className="catalog-pagination">
      <button type="button" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>{t('previous')}</button>
      <span>{t('page')} {page} / {pages}</span>
      <button type="button" onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page >= pages}>{t('next')}</button>
    </div>}
  </section>;
}
