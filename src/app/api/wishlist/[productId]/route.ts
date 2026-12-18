import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

async function proxy(request: NextRequest, productId: string, method: 'GET' | 'DELETE') {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/wishlist/${encodeURIComponent(productId)}`, {
      method, headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the wishlist service.' }, { status: 502 });
  }
}
export async function GET(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  return proxy(request, productId, 'GET');
}
export async function DELETE(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  return proxy(request, productId, 'DELETE');
}
