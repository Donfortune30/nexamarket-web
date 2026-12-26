import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function PATCH(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { productId } = await context.params;
  try {
    const body = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/price-alerts/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body), cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to update this price alert.' }, { status: 502 });
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { productId } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/price-alerts/${encodeURIComponent(productId)}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to cancel this price alert.' }, { status: 502 });
  }
}
