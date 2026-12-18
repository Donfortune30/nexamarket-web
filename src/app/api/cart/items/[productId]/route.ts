import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

async function proxy(productId: string, method: 'PATCH' | 'DELETE', request?: NextRequest) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const body = method === 'PATCH' ? await request?.json() : undefined;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/cart/items/${encodeURIComponent(productId)}`, {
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
export async function PATCH(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  return proxy(productId, 'PATCH', request);
}
export async function DELETE(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  return proxy(productId, 'DELETE');
}
