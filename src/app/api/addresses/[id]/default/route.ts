import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';
export const runtime = 'nodejs';
type Context = { params: Promise<{ id: string }> };
export async function PATCH(_request: Request, context: Context) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const { id } = await context.params;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/addresses/${encodeURIComponent(id)}/default`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to update the default address.' }, { status: 502 }); }
}
