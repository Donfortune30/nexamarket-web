import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST(_request: NextRequest) {
  const jar = await cookies();
  const refreshToken = jar.get('nexa_refresh')?.value;
  if (!refreshToken) return NextResponse.json({ message: 'Session expired. Please sign in again.' }, { status: 401 });
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/refresh`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }), cache: 'no-store',
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const response = NextResponse.json({ message: data.message || 'Session expired.' }, { status: upstream.status });
      response.cookies.set('nexa_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
      response.cookies.set('nexa_refresh', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
      return response;
    }
    const response = NextResponse.json({ success: true });
    response.cookies.set('nexa_session', data.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 15 * 60 });
    response.cookies.set('nexa_refresh', data.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 });
    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to refresh your session.' }, { status: 502 });
  }
}