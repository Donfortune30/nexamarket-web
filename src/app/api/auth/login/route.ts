import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

// Render's free web services can spin down after inactivity. The first request may
// receive a platform 502 while the instance wakes, so retry transient gateway/network
// failures before returning an error to the customer.
const RETRY_DELAYS_MS = [0, 15_000, 25_000, 35_000] as const;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function redactPreview(body: string) {
  return body
    .slice(0, 240)
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/(accessToken|refreshToken|token|password)(["'\s:=]+)[^,"'\s}]+/gi, '$1$2[redacted]');
}

export async function POST(request: NextRequest) {
  let apiOrigin = 'unresolved';

  try {
    const payload = await request.json();
    const apiBaseUrl = getApiBaseUrl();
    apiOrigin = new URL(apiBaseUrl).origin;

    let upstream: Response | undefined;
    let responseBody = '';
    let lastError: unknown;

    for (let attempt = 0; attempt < RETRY_DELAYS_MS.length; attempt += 1) {
      const delay = RETRY_DELAYS_MS[attempt];
      if (delay > 0) await wait(delay);

      try {
        upstream = await fetch(`${apiBaseUrl}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
          cache: 'no-store',
          signal: AbortSignal.timeout(25_000),
        });
        responseBody = await upstream.text();

        if (![502, 503, 504].includes(upstream.status) || attempt === RETRY_DELAYS_MS.length - 1) {
          break;
        }

        console.warn('[auth-login] Retrying transient API gateway response', {
          apiOrigin,
          status: upstream.status,
          attempt: attempt + 1,
          nextDelayMs: RETRY_DELAYS_MS[attempt + 1],
        });
      } catch (error) {
        lastError = error;
        if (attempt === RETRY_DELAYS_MS.length - 1) break;
        console.warn('[auth-login] Retrying transient API connection failure', {
          apiOrigin,
          attempt: attempt + 1,
          nextDelayMs: RETRY_DELAYS_MS[attempt + 1],
          error: error instanceof Error ? error.name : 'UnknownError',
        });
      }
    }

    if (!upstream) {
      console.error('[auth-login] API remained unreachable after retries', {
        apiOrigin,
        error: lastError instanceof Error ? `${lastError.name}: ${lastError.message}` : 'No response',
      });
      return NextResponse.json(
        { message: 'The authentication service is temporarily unavailable. Please try again shortly.' },
        { status: 503 },
      );
    }

    type LoginApiResponse = {
      message?: string | string[];
      user?: { role?: string; [key: string]: unknown };
      accessToken?: string;
      refreshToken?: string;
    };

    let data: LoginApiResponse;
    try {
      const parsed: unknown = responseBody ? JSON.parse(responseBody) : {};
      data = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? parsed as LoginApiResponse
        : {};
    } catch {
      console.error('[auth-login] API returned a non-JSON response after retries ' + JSON.stringify({
        apiOrigin,
        status: upstream.status,
        contentType: upstream.headers.get('content-type'),
        responseUrl: upstream.url,
        redirected: upstream.redirected,
        bodyLength: responseBody.length,
        bodyPreview: redactPreview(responseBody),
      }));
      return NextResponse.json(
        { message: 'The authentication service is temporarily unavailable. Please try again shortly.' },
        { status: 503 },
      );
    }

    if (!upstream.ok) {
      if ([502, 503, 504].includes(upstream.status)) {
        return NextResponse.json(
          { message: 'The authentication service is temporarily unavailable. Please try again shortly.' },
          { status: 503 },
        );
      }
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
    console.error('[auth-login] Authentication request failed', { apiOrigin, error: detail });
    return NextResponse.json({ message: 'Unable to reach the authentication service.' }, { status: 502 });
  }
}
