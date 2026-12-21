import { NextRequest, NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../lib/api-url';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const country = searchParams.get('country')?.trim() ?? '';
  const state = searchParams.get('state')?.trim() ?? '';
  const city = searchParams.get('city')?.trim() ?? '';

  if (!country || !state || country.length > 80 || state.length > 100 || city.length > 100) {
    return NextResponse.json({ message: 'A valid country and state are required.' }, { status: 400 });
  }

  try {
    const query = new URLSearchParams({ country, state, ...(city ? { city } : {}) });
    const upstream = await fetch(getApiBaseUrl() + '/api/v1/shipping/quote?' + query.toString(), { cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to check delivery availability right now.' }, { status: 502 });
  }
}
