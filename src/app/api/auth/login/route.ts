import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  let apiOrigin = 'unresolved';

  try {
    const payload = await request.json();
    const apiBaseUrl = getApiBaseUrl();
    apiOrigin = new URL(apiBaseUrl).origin;

    const upstream = await fetch(`${apiBaseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    });

    const responseBody = await upstream.text();
    let data: Record<string, any>;
    try {
      data = responseBody ? JSON.parse(responseBody) : {};
    } catch {
      const preview = responseBody
        .slice(0, 240)
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
        .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
        .replace(/(accessToken|refreshToken|token|password)(["'\s:=]+)[^,"'\s}]+/gi, '$1$2[redacted]');
      console.error('[auth-login] API non-JSON response ' + JSON.stringify({
        apiOrigin,
        status: upstream.status,
        contentType: upstream.headers.get('content-type'),
        responseUrl: upstream.url,
        redirected: upstream.redirected,
        bodyLength: responseBody.length,
        bodyPreview: preview,
      }));
      return NextResponse.json(
        { message: 'The authentication service returned an invalid response. Please try again.' },
        { status: 502 },
      );
    }

    if (!upstream.ok) {
      return NextResponse.json({ message: data.message || 'Email or password is incorrect.' }, { status: upstream.status });
    }

    // Administrator authentication belongs exclusively to the separately deployed Admin Console.
    if (data.user?.role === 'ADMIN') {
      return NextResponse.json(
        { message: 'Administrator accounts must sign in through the separate NexaMarket Admin Console.' },
        { status: 403 },
      );
    }

    if (!data.accessToken || !data.refreshToken || !data.user) {
      console.error('[auth-login] API returned an incomplete success payload', { apiOrigin });
      return NextResponse.json(
        { message: 'The authentication service returned an incomplete response. Please try again.' },
        { status: 502 },
      );
    }

    const response = NextResponse.json({ user: data.user }, { status: 200 });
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
  } catch (error) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    console.error('[auth-login] Authentication upstream request failed', { apiOrigin, error: detail });
    return NextResponse.json({ message: 'Unable to reach the authentication service.' }, { status: 502 });
  }
}
