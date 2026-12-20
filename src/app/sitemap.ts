import type { MetadataRoute } from 'next';

const SITE_URL = 'https://nexamarket-web.onrender.com';
const CATALOGUE_URL = 'https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/public-catalogue';

type CatalogueItem = { id: string; createdAt?: string };
type CataloguePage = { items?: CatalogueItem[]; pages?: number };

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
    const pages = Math.min(Math.max(Number(firstPage.pages) || 1, 1), 100);
    for (let page = 2; page <= pages; page++) {
      const url = new URL(CATALOGUE_URL);
      url.searchParams.set('page', String(page));
      url.searchParams.set('limit', '50');
      const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
      if (!response.ok) break;
      const payload = await response.json() as CataloguePage;
      products.push(...(payload.items ?? []));
    }
    return [
      ...staticRoutes,
      ...products.filter(product => product.id).map(product => ({
        url: `${SITE_URL}/products/${encodeURIComponent(product.id)}`,
        lastModified: product.createdAt ? new Date(product.createdAt) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
