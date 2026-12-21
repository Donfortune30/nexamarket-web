import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/email-verification/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: payload.token }),
      cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the email verification service.' }, { status: 502 });
  }
}
