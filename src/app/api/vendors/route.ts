import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../lib/api-url';

export const runtime = 'nodejs';

async function sessionToken() {
  return (await cookies()).get('nexa_session')?.value;
}

export async function GET() {
  const token = await sessionToken();
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const token = await sessionToken();
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const payload = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/apply`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}

export async function PATCH(request: NextRequest) {
  const token = await sessionToken();
  if (!token) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const payload = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/application`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}
