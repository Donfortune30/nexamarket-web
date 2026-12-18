import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// The public catalogue runs on Supabase Edge Functions so it does not depend
// on the Render free web service waking from its inactivity sleep.
const CATALOGUE_URL = 'https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/public-catalogue';

export async function GET(request: NextRequest) {
  try {
    const upstreamUrl = new URL(CATALOGUE_URL);
    request.nextUrl.searchParams.forEach((value, key) => upstreamUrl.searchParams.set(key, value));

    const upstream = await fetch(upstreamUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
      headers: { Accept: 'application/json' },
    });

    const contentType = upstream.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      console.error('Catalogue edge function returned a non-JSON response', {
        status: upstream.status,
        contentType,
      });
      return NextResponse.json(
        { message: 'The catalogue service is temporarily unavailable. Please retry shortly.' },
        { status: 503, headers: { 'Retry-After': '10' } },
      );
    }

    const data: unknown = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json(data, {
        status: upstream.status,
        headers: { 'Retry-After': upstream.headers.get('Retry-After') ?? '10' },
      });
    }

    if (
      !data ||
      typeof data !== 'object' ||
      !Array.isArray((data as { items?: unknown }).items) ||
      typeof (data as { total?: unknown }).total !== 'number'
    ) {
      console.error('Catalogue edge function returned an invalid product payload');
      return NextResponse.json(
        { message: 'The catalogue returned an invalid response. Please retry shortly.' },
        { status: 502 },
      );
    }

    return NextResponse.json(data, {
      status: 200,
      headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120' },
    });
  } catch (error) {
    console.error('Catalogue edge function request failed', {
      error: error instanceof Error ? error.name : 'UnknownError',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { message: 'The catalogue service is temporarily unavailable. Please retry shortly.' },
      { status: 503, headers: { 'Retry-After': '10' } },
    );
  }
}
