import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../lib/api-url';

export const dynamic = 'force-dynamic';
// Render's free API service can take over a minute to wake from inactivity.
export const maxDuration = 120;

export async function GET(request: NextRequest) {
  let upstreamUrl: URL | null = null;
  try {
    const query = request.nextUrl.searchParams.toString();
    upstreamUrl = new URL(`${getApiBaseUrl()}/api/v1/products${query ? `?${query}` : ''}`);
    const upstream = await fetch(upstreamUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(110000),
      headers: { Accept: 'application/json' },
    });

    const body = await upstream.text();
    let data: unknown;
    try {
      data = JSON.parse(body);
    } catch {
      console.error('Product API returned a non-JSON response', {
        host: upstreamUrl.host,
        status: upstream.status,
        contentType: upstream.headers.get('content-type'),
      });
      return NextResponse.json(
        { message: 'The catalogue service is starting or temporarily unavailable. Please retry shortly.' },
        { status: 503, headers: { 'Retry-After': '10' } },
      );
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error('Product API request failed', {
      host: upstreamUrl?.host ?? 'unresolved',
      error: error instanceof Error ? error.name : 'UnknownError',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    return NextResponse.json(
      { message: 'Unable to reach the catalogue service. Please try again shortly.' },
      { status: 503, headers: { 'Retry-After': '10' } },
    );
  }
}
