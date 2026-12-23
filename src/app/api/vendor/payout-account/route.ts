import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

async function sessionToken() { return (await cookies()).get('nexa_session')?.value; }

export async function GET() {
  const token = await sessionToken();
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/vendors/payout-account/banks`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load supported banks.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const token = await sessionToken();
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const payload = await request.json();
    const response = await fetch(`${getApiBaseUrl()}/api/v1/vendors/payout-account/verify`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), cache: 'no-store',
    });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ message: 'Unable to verify the payout bank account.' }, { status: 502 });
  }
}
