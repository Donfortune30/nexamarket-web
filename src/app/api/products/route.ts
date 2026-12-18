import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../lib/api-url';

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.toString();
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/products${query ? `?${query}` : ''}`, { cache: 'no-store' });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load products right now.' }, { status: 502 });
  }
}
