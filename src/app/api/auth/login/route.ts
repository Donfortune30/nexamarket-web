import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) return NextResponse.json({ message: 'Authentication service is not configured.' }, { status: 503 });

  try {
    const payload = await request.json();
    const upstream = await fetch(`${apiUrl.replace(/\/$/, '')}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ message: data.message || 'Email or password is incorrect.' }, { status: upstream.status });

    const response = NextResponse.json({ user: data.user }, { status: 200 });
    response.cookies.set('nexa_session', data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to reach the authentication service.' }, { status: 502 });
  }
}

