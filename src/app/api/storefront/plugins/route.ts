import { NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/storefront/plugins`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(6000),
      headers: { Accept: 'application/json' },
    });
    const data: unknown = await upstream.json().catch(() => null);
    if (!upstream.ok || !data || typeof data !== 'object' || !Array.isArray((data as { plugins?: unknown }).plugins)) {
      return NextResponse.json(
        { plugins: [], message: 'The storefront plugin registry is temporarily unavailable.' },
        { status: upstream.ok ? 502 : upstream.status, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.json(data, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { plugins: [], message: 'The storefront plugin registry is temporarily unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '10' } },
    );
  }
}
