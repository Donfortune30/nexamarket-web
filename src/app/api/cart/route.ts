import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../lib/api-url';

export const runtime = 'nodejs';

async function proxy(request: NextRequest, method: 'GET' | 'POST' | 'DELETE') {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const body = method === 'POST' ? await request.json() : undefined;
    // The API exposes item creation at /cart/items; /cart itself is read/clear only.
    const endpoint = method === 'POST' ? '/api/v1/cart/items' : '/api/v1/cart';
    const upstream = await fetch(`${getApiBaseUrl()}${endpoint}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store',
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the cart service.' }, { status: 502 });
  }
}
export async function GET(request: NextRequest) { return proxy(request, 'GET'); }
export async function POST(request: NextRequest) { return proxy(request, 'POST'); }
export async function DELETE(request: NextRequest) { return proxy(request, 'DELETE'); }
