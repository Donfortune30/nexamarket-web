import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST(_request: Request, context: { params: Promise<{ id: string; vendorOrderId: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id, vendorOrderId } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/orders/${encodeURIComponent(id)}/vendor-orders/${encodeURIComponent(vendorOrderId)}/confirm-delivery`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the order service.' }, { status: 502 });
  }
}
