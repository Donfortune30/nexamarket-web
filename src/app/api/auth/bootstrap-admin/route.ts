import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Sign in to continue.' }, { status: 401 });

  try {
    const body = await request.json();
    const secret = typeof body.secret === 'string' ? body.secret : '';
    if (!secret || secret.length > 256) {
      return NextResponse.json({ message: 'Enter the administrator setup code.' }, { status: 400 });
    }

    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/auth/bootstrap-admin`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'x-admin-bootstrap-secret': secret,
      },
      body: '{}',
      cache: 'no-store',
    });
    const data = await upstream.json();
    const response = NextResponse.json(
      upstream.ok ? { message: 'Administrator access has been enabled for your account. Sign in again to enter the admin workspace.' } : { message: Array.isArray(data.message) ? data.message.join(' ') : data.message || 'Unable to complete administrator setup.' },
      { status: upstream.status, headers: { 'Cache-Control': 'no-store' } },
    );
    if (upstream.ok) response.cookies.set('nexa_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to reach the administrator setup service.' }, { status: 502 });
  }
}
