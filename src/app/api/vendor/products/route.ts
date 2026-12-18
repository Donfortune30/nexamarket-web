import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

async function token() { return (await cookies()).get('nexa_session')?.value; }

export async function GET(request: NextRequest) {
  const session = await token();
  if (!session) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const query = request.nextUrl.searchParams.toString();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/products${query ? `?${query}` : ''}`, {
      headers: { Authorization: `Bearer ${session}` }, cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}

export async function POST(request: NextRequest) {
  const session = await token();
  if (!session) return NextResponse.json({ message: 'Not authenticated.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/products`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(await request.json()), cache: 'no-store',
    });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to reach the marketplace service.' }, { status: 502 });
  }
}
