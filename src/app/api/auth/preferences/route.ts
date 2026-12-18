import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function PATCH(request: NextRequest) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const payload = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/preferences`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({ message: 'Unable to save preferences.' }));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to save account preferences.' }, { status: 502 });
  }
}
