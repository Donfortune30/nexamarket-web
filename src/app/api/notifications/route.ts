import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../lib/api-url';
export const runtime = 'nodejs';
async function getToken() {
  return (await cookies()).get('nexa_session')?.value;
}
export async function GET() {
  const token = await getToken();
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/notifications`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to reach notifications.' }, { status: 502 }); }
}
export async function PATCH() {
  const token = await getToken();
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/notifications/read-all`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to update notifications.' }, { status: 502 }); }
}
export async function DELETE() {
  const token = await getToken();
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/notifications`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch { return NextResponse.json({ message: 'Unable to clear notifications.' }, { status: 502 }); }
}
