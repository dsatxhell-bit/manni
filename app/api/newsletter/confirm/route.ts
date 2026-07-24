import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get('token');
  if (!token) return NextResponse.redirect(new URL('/?newsletter=invalid', url.origin));

  const { error } = await supabaseAdmin()
    .from('newsletter_subscribers')
    .update({ confirmed: true, confirmation_token: null })
    .eq('confirmation_token', token);

  return NextResponse.redirect(new URL(error ? '/?newsletter=invalid' : '/?newsletter=confirmed', url.origin));
}
