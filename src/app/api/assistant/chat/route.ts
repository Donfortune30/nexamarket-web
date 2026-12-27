import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export async function POST(request: NextRequest) {
  const session = (await cookies()).get('nexa_session')?.value;
  if (!session) return NextResponse.json({ message: 'Sign in to use Nexa Assist.' }, { status: 401 });
  try {
    const payload = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/assistant/chat`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({ message: 'Nexa Assist is temporarily unavailable.' }));
    return NextResponse.json(data, { status: upstream.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Unable to reach Nexa Assist. Please try again.' }, { status: 502 });
  }
}
