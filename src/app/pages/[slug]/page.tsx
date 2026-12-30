import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApiBaseUrl } from '../../../lib/api-url';

export const dynamic = 'force-dynamic';

type StorePage = {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  body: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  publishedAt?: string | null;
};

async function loadPage(slug: string): Promise<StorePage | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return null;
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/content/pages/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(7000),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || !('title' in data) || !('body' in data)) return null;
    return data as StorePage;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) return { title: 'Page not found', robots: { index: false, follow: false } };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.summary || undefined,
    alternates: { canonical: `/pages/${encodeURIComponent(page.slug)}` },
    openGraph: {
      type: 'article',
      title: page.seoTitle || page.title,
      description: page.seoDescription || page.summary || undefined,
    },
  };
}

export default async function StoreContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) notFound();
  const paragraphs = page.body.split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);

  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <Link className="brand" href="/">NEXA<span>MARKET</span></Link>
        <nav aria-label="Marketplace navigation">
          <Link href="/products">Shop</Link>
          <Link href="/stores">Stores</Link>
          <Link href="/account">My account</Link>
        </nav>
      </header>
      <article className="store-content-page" style={{ maxWidth: 920, margin: '0 auto', padding: 'clamp(28px, 6vw, 72px) 20px 100px' }}>
        <Link href="/" className="text-link">← Back to NexaMarket</Link>
        <header style={{ margin: '28px 0 36px' }}>
          <p className="eyebrow">NEXAMARKET</p>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', lineHeight: 1.12, margin: '12px 0' }}>{page.title}</h1>
          {page.summary && <p style={{ fontSize: '1.12rem', color: 'var(--muted, #667085)', lineHeight: 1.7 }}>{page.summary}</p>}
        </header>
        <div style={{ fontSize: '1rem', lineHeight: 1.85, overflowWrap: 'anywhere' }}>
          {paragraphs.map((paragraph, index) => <p key={index} style={{ whiteSpace: 'pre-wrap', margin: '0 0 1.35em' }}>{paragraph}</p>)}
        </div>
      </article>
    </main>
  );
}
