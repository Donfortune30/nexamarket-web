import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function PATCH(_request: Request, context: { params: Promise<{ returnId: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const { returnId } = await context.params;
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/orders/returns/${encodeURIComponent(returnId)}/dispatch`, {
      method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the returns service.' }, { status: 502 });
  }
}
