import { NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../lib/api-url';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/store-settings`, { cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load marketplace payment settings.' }, { status: 502 });
  }
}
