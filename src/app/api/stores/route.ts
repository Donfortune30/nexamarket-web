import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../lib/api-url';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.toString();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors${query ? `?${query}` : ''}`, { cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load stores right now.' }, { status: 502 });
  }
}
