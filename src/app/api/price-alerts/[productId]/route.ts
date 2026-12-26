import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

async function proxy(request: NextRequest, context: { params: Promise<{ productId: string }> }, method: 'GET' | 'POST' | 'PATCH' | 'DELETE') {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { productId } = await context.params;
  try {
    const headers: Record<string, string> = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
    let body: string | undefined;
    if (method === 'POST' || method === 'PATCH') {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(await request.json());
    }
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/price-alerts/${encodeURIComponent(productId)}`, {
      method, headers, body, cache: 'no-store', signal: AbortSignal.timeout(10000),
    });
    const raw = await upstream.text();
    let payload: unknown;
    try { payload = raw ? JSON.parse(raw) : {}; }
    catch { payload = { message: upstream.ok ? 'The price-alert service returned an invalid response.' : 'Price alerts are temporarily unavailable.' }; }
    return NextResponse.json(payload, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Price alerts are temporarily unavailable. Please try again.' }, { status: 502 });
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ productId: string }> }) { return proxy(request, context, 'GET'); }
export async function POST(request: NextRequest, context: { params: Promise<{ productId: string }> }) { return proxy(request, context, 'POST'); }
export async function PATCH(request: NextRequest, context: { params: Promise<{ productId: string }> }) { return proxy(request, context, 'PATCH'); }
export async function DELETE(request: NextRequest, context: { params: Promise<{ productId: string }> }) { return proxy(request, context, 'DELETE'); }
