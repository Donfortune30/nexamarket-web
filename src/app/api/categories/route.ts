import { NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../lib/api-url';

export async function GET() {
  try {
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/categories`, { cache: 'no-store' });
    const data = await upstream.json();
    return NextResponse.json(data, { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load categories right now.' }, { status: 502 });
  }
}
