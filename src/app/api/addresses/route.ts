import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../lib/api-url';
export const runtime = 'nodejs';
async function proxy(request: NextRequest, method: 'GET' | 'POST') {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const body = method === 'POST' ? await request.json() : undefined;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/addresses`, { method, headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to reach the address service.' }, { status: 502 }); }
}
export async function GET(request: NextRequest) { return proxy(request, 'GET'); }
export async function POST(request: NextRequest) { return proxy(request, 'POST'); }
