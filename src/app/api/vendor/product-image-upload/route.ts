import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const UPLOAD_FUNCTION = 'https://lehjexrkqzqrexkwcgks.supabase.co/functions/v1/nexamarket-product-image-upload';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_q2IY84W5xh3DLn2S0LKCow_Grr0nyYD';

export async function POST(request: NextRequest) {
  const session = (await cookies()).get('nexa_session')?.value;
  if (!session) return NextResponse.json({ message: 'Sign in to upload product images.' }, { status: 401 });

  try {
    const body = await request.json();
    const upstream = await fetch(UPLOAD_FUNCTION, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session}`,
        apikey: SUPABASE_PUBLISHABLE_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const result = await upstream.json();
    return NextResponse.json(result, { status: upstream.status, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ message: 'Unable to prepare the image upload. Please try again.' }, { status: 502 });
  }
}
