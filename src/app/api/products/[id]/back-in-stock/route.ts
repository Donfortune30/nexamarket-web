import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/products/${encodeURIComponent(id)}/back-in-stock`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the restock alert service.' }, { status: 502 });
  }
}

export async function POST(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/products/${encodeURIComponent(id)}/back-in-stock`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the restock alert service.' }, { status: 502 });
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/products/${encodeURIComponent(id)}/back-in-stock`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the restock alert service.' }, { status: 502 });
  }
}
