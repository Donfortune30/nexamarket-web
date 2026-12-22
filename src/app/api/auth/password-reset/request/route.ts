import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../../lib/api-url';
export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/password-reset/request`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to reach the password recovery service.' }, { status: 502 }); }
}
