import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {

  try {
    const payload = await request.json();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ message: data.message || 'Unable to create account.' }, { status: upstream.status });

    const response = NextResponse.json({ user: data.user }, { status: 201 });
    response.cookies.set('nexa_session', data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    });
    response.cookies.set('nexa_refresh', data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to reach the authentication service.' }, { status: 502 });
  }
}
