import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const CATALOGUE_URL = 'https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/public-catalogue';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!id || id.length > 128) return NextResponse.json({ message: 'Invalid product ID.' }, { status: 400 });
    const upstreamUrl = new URL(CATALOGUE_URL);
    upstreamUrl.searchParams.set('id', id);
    const upstream = await fetch(upstreamUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json' },
    });
    const contentType = upstream.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return NextResponse.json({ message: 'The catalogue service is temporarily unavailable.' }, { status: 503, headers: { 'Retry-After': '10' } });
    }
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json(data, { status: upstream.status, headers: { 'Retry-After': upstream.headers.get('Retry-After') ?? '10' } });
    if (!data || typeof data !== 'object' || !('item' in data) || !(data as { item?: unknown }).item) {
      return NextResponse.json({ message: 'The catalogue returned an invalid product response.' }, { status: 502 });
    }
    return NextResponse.json((data as { item: unknown }).item, {
      status: 200,
      headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' },
    });
  } catch (error) {
    console.error('Product detail catalogue request failed', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ message: 'The catalogue service is temporarily unavailable.' }, { status: 503, headers: { 'Retry-After': '10' } });
  }
}
