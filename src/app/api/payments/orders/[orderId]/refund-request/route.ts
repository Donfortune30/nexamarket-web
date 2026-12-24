import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../../lib/api-url';

export const runtime = 'nodejs';

async function forward(request: NextRequest, context: { params: Promise<{ orderId: string }> }, method: 'GET' | 'POST') {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { orderId } = await context.params;
  try {
    const body = method === 'POST' ? await request.json().catch(() => ({})) : undefined;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/payments/orders/${encodeURIComponent(orderId)}/refund-request`, {
      method,
      headers: { Authorization: `Bearer ${token}`, ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}) },
      ...(method === 'POST' ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the refund service.' }, { status: 502 });
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ orderId: string }> }) {
  return forward(request, context, 'GET');
}

export async function POST(request: NextRequest, context: { params: Promise<{ orderId: string }> }) {
  return forward(request, context, 'POST');
}
