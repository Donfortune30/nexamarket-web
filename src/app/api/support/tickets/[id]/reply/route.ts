import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../../../lib/api-url';
export const runtime = 'nodejs';
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const session=(await cookies()).get('nexa_session')?.value;if(!session)return NextResponse.json({message:'Authentication required.'},{status:401});
 try{const {id}=await params;const body=await request.json();const upstream=await fetch(`${getApiBaseUrl()}/api/v1/support/tickets/${encodeURIComponent(id)}/reply`,{method:'POST',headers:{Authorization:`Bearer ${session}`,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});return NextResponse.json(await upstream.json(),{status:upstream.status});}
 catch{return NextResponse.json({message:'Unable to send your support reply.'},{status:502});}
}
