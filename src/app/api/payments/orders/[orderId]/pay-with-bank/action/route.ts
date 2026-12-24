import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../../../lib/api-url';
export const runtime = 'nodejs';
export async function POST(request: Request, context: { params: Promise<{ orderId: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { orderId } = await context.params;
  const body = await request.json().catch(() => ({}));
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/payments/orders/${encodeURIComponent(orderId)}/pay-with-bank/action`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to continue bank authorization.' }, { status: 502 }); }
}
