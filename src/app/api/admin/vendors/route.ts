import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export async function GET(request: NextRequest) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const query = request.nextUrl.searchParams.toString();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/admin/applications${query ? `?${query}` : ''}`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}
