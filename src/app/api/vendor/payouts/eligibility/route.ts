import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../lib/api-url';

export const runtime = 'nodejs';

export async function GET() {
  const token = (await cookies()).get('nexa_session')?.value;
  if (!token) return NextResponse.json({ message: 'Authentication required.' }, { status: 401 });
  try {
    const response = await fetch(`${getApiBaseUrl()}/api/v1/vendors/payouts/eligibility`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
    });
    return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  } catch {
    return NextResponse.json({ message: 'Unable to load settlement eligibility.' }, { status: 502 });
  }
}
