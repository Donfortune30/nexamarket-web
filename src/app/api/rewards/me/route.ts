import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function GET() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/rewards/me`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({ message: 'Unable to load rewards.' }));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the rewards service.' }, { status: 502 });
  }
}
