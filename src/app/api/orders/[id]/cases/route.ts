import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/orders/${encodeURIComponent(id)}/cases`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the order support service.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/orders/${encodeURIComponent(id)}/cases`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body), cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the order support service.' }, { status: 502 });
  }
}
