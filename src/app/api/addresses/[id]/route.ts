import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';
export const runtime = 'nodejs';
type Context = { params: Promise<{ id: string }> };
async function proxy(request: NextRequest, context: Context, method: 'PATCH' | 'DELETE') {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const { id } = await context.params;
    const body = method === 'PATCH' ? await request.json() : undefined;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/addresses/${encodeURIComponent(id)}`, { method, headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to update the address.' }, { status: 502 }); }
}
export async function PATCH(request: NextRequest, context: Context) { return proxy(request, context, 'PATCH'); }
export async function DELETE(request: NextRequest, context: Context) { return proxy(request, context, 'DELETE'); }
