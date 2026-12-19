import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function PATCH(_request: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/orders/${encodeURIComponent(id)}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({ message: 'Invalid order service response.' }));
    return NextResponse.json(data, { status: upstream.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the order service. Refresh the order before trying again.' }, { status: 502 });
  }
}
