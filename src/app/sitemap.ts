import type { MetadataRoute } from 'next';
import { getApiBaseUrl } from '../lib/api-url';

const SITE_URL = 'https://nexamarket-web.onrender.com';
const CATALOGUE_URL = 'https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/public-catalogue';

type CatalogueItem = { id: string; createdAt?: string };
type CataloguePage = { items?: CatalogueItem[] };
type StoreItem = { slug: string; createdAt?: string };
type StorePage = { items?: StoreItem[]; pages?: number };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/stores`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/vendor`, lastModified: now, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.3 },
  ];

  try {
    const firstUrl = new URL(CATALOGUE_URL);
    firstUrl.searchParams.set('page', '1');
    firstUrl.searchParams.set('limit', '50');
    const firstResponse = await fetch(firstUrl, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!firstResponse.ok) return staticRoutes;
    const firstPage = await firstResponse.json() as CataloguePage;
    const products = [...(firstPage.items ?? [])];
    let page = 2;
    while ((firstPage.items?.length ?? 0) === 50 && page <= 100) {
      const url = new URL(CATALOGUE_URL);
      url.searchParams.set('page', String(page));
      url.searchParams.set('limit', '50');
      const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
      if (!response.ok) break;
      const payload = await response.json() as CataloguePage;
      const items = payload.items ?? [];
      products.push(...items);
      if (items.length < 50) break;
      page++;
    }

    const stores: StoreItem[] = [];
    try {
      const storeBase = getApiBaseUrl();
      const firstStoresUrl = new URL('/api/v1/vendors?page=1&limit=50', storeBase);
      const firstStoresResponse = await fetch(firstStoresUrl, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
      if (firstStoresResponse.ok) {
        const firstStores = await firstStoresResponse.json() as StorePage;
        stores.push(...(firstStores.items ?? []));
        const storePages = Math.min(Math.max(Number(firstStores.pages) || 1, 1), 100);
        for (let storePage = 2; storePage <= storePages; storePage++) {
          const url = new URL(`/api/v1/vendors?page=${storePage}&limit=50`, storeBase);
          const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
          if (!response.ok) break;
          const payload = await response.json() as StorePage;
          stores.push(...(payload.items ?? []));
        }
      }
    } catch {
      // Keep product URLs in the sitemap if the vendor directory is temporarily unavailable.
    }

    return [
      ...staticRoutes,
      ...products.filter(product => product.id).map(product => ({
        url: `${SITE_URL}/products/${encodeURIComponent(product.id)}`,
        lastModified: product.createdAt ? new Date(product.createdAt) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
      ...stores.filter(store => store.slug).map(store => ({
        url: `${SITE_URL}/stores/${encodeURIComponent(store.slug)}`,
        lastModified: store.createdAt ? new Date(store.createdAt) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
