import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';
export const runtime = 'nodejs';
export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/products/${encodeURIComponent(id)}/questions`, { cache: 'no-store' });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch { return NextResponse.json({ message: 'Unable to load product questions.' }, { status: 502 }); }
}
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Sign in to ask a product question.' }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const response = await fetch(`${getApiBaseUrl()}/api/v1/products/${encodeURIComponent(id)}/questions`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch { return NextResponse.json({ message: 'Unable to send your product question.' }, { status: 502 }); }
}
