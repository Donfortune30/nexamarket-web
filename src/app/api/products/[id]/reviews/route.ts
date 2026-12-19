import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

async function productReviewsUrl(id: string) {
  if (!id || id.length > 128) return null;
  return `${getApiBaseUrl()}/api/v1/products/${encodeURIComponent(id)}/reviews`;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    const url = await productReviewsUrl(id);
    if (!url) return NextResponse.json({ message: 'Invalid product ID.' }, { status: 400 });
    const upstream = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(15000) });
    const data = await upstream.json().catch(() => ({ message: 'Invalid review service response.' }));
    return NextResponse.json(data, { status: upstream.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Reviews are temporarily unavailable.' }, { status: 503 });
  }
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Sign in to submit a review.' }, { status: 401 });
  try {
    const { id } = await params;
    const url = await productReviewsUrl(id);
    if (!url) return NextResponse.json({ message: 'Invalid product ID.' }, { status: 400 });
    const body = await request.json();
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });
    const data = await upstream.json().catch(() => ({ message: 'Invalid review service response.' }));
    return NextResponse.json(data, { status: upstream.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Unable to submit your review right now.' }, { status: 503 });
  }
}
