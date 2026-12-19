import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../../lib/api-url';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const { id } = await params;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/admin/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(await request.json()),
      cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}
