import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from './src/lib/api-url';

function expiresSoon(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now() + 60_000;
  } catch {
    return true;
  }
}

export async function middleware(request: NextRequest) {
  const access = request.cookies.get('nexa_session')?.value;
  const refresh = request.cookies.get('nexa_refresh')?.value;
  if (!access || !refresh || !expiresSoon(access)) return NextResponse.next();

  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/refresh`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh }), cache: 'no-store',
    });
    const data = await upstream.json().catch(() => ({}));

    // A temporary API outage must never destroy a customer's valid refresh
    // session. Clear credentials only when the API explicitly rejects the
    // refresh token; preserve them on 5xx, rate limits, and malformed responses.
    if (upstream.status === 401) {
      const response = NextResponse.next();
      response.cookies.set('nexa_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
      response.cookies.set('nexa_refresh', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
      return response;
    }

    if (!upstream.ok || !data.accessToken || !data.refreshToken) {
      return NextResponse.next();
    }

    const response = NextResponse.next();
    response.cookies.set('nexa_session', data.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 15 * 60 });
    response.cookies.set('nexa_refresh', data.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 30 * 24 * 60 * 60 });
    return response;
  } catch {
    return NextResponse.next();
  }
}

export const config = {
  matcher: ['/((?!api/auth/(?:refresh|logout|login|register)|_next/static|_next/image|favicon.ico).*)'],
};
