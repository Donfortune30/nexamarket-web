import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = (await cookies()).get('nexa_session')?.value;
  if (!session) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const { id } = await params;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/products/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${session}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(await request.json()), cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = (await cookies()).get('nexa_session')?.value;
  if (!session) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const { id } = await params;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/products/${encodeURIComponent(id)}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${session}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}
