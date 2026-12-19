import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getApiBaseUrl } from '../../../../lib/api-url';
export const runtime = 'nodejs';
async function token(){return (await cookies()).get('nexa_session')?.value;}
export async function GET(){
 const session=await token();if(!session)return NextResponse.json({message:'Authentication required.'},{status:401});
 try{const upstream=await fetch(`${getApiBaseUrl()}/api/v1/support/tickets`,{headers:{Authorization:`Bearer ${session}`},cache:'no-store'});return NextResponse.json(await upstream.json(),{status:upstream.status});}
 catch{return NextResponse.json({message:'Unable to reach customer support.'},{status:502});}
}
export async function POST(request:NextRequest){
 const session=await token();if(!session)return NextResponse.json({message:'Authentication required.'},{status:401});
 try{const body=await request.json();const upstream=await fetch(`${getApiBaseUrl()}/api/v1/support/tickets`,{method:'POST',headers:{Authorization:`Bearer ${session}`,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});return NextResponse.json(await upstream.json(),{status:upstream.status});}
 catch{return NextResponse.json({message:'Unable to submit your support request.'},{status:502});}
}
