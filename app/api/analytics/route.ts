import {NextResponse} from 'next/server';
import {z} from 'zod';
import {createClient} from '@/lib/supabase/server';

const EventSchema=z.object({
  anonymous_id:z.string().min(4).max(100),session_id:z.string().min(4).max(100),
  event_name:z.string().min(1).max(80),path:z.string().max(500),referrer:z.string().max(1000).optional(),
  element_text:z.string().max(300).optional(),element_href:z.string().max(1000).optional(),metadata:z.record(z.string(),z.unknown()).optional()
});
export async function POST(req:Request){
  try{
    const body=EventSchema.parse(await req.json());
    const supabase=await createClient();
    const {data:{user}}=await supabase.auth.getUser();
    const {error}=await supabase.from('analytics_events').insert({...body,user_id:user?.id||null});
    if(error) throw error;
    return NextResponse.json({ok:true});
  }catch{return NextResponse.json({ok:false},{status:400});}
}
