import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST() {
  const jar = await cookies();
  const token = jar.get('nexa_session')?.value;
  try {
    if (token) {
      await fetch(`${getApiBaseUrl()}/api/v1/auth/logout`, {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
      });
    }
  } catch {
    // Clear browser credentials even when the API is temporarily unreachable.
  }
  const response = NextResponse.json({ success: true });
  for (const name of ['nexa_session', 'nexa_refresh']) {
    response.cookies.set(name, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  }
  return response;
}
