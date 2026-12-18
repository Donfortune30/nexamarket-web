import { NextResponse } from 'next/server';
import { getApiBaseUrl } from '../../../../lib/api-url';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const upstream = await fetch(`${getApiBaseUrl()}/api/v1/vendors/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    return NextResponse.json(await upstream.json(), { status: upstream.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load this store right now.' }, { status: 502 });
  }
}
