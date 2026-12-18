import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';
export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  const status = request.nextUrl.searchParams.get('status') || 'ALL';
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/orders/admin?status=${encodeURIComponent(status)}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch { return NextResponse.json({ message: 'Unable to reach the order service.' }, { status: 502 }); }
}
