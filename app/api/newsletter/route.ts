import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { sendEmail } from '@/lib/email';

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });

  const email = parsed.data.email.toLowerCase();
  const token = randomUUID();
  const db = supabaseAdmin();
  const { error } = await db.from('newsletter_subscribers').upsert(
    { email, confirmed: false, confirmation_token: token, subscribed_at: new Date().toISOString() },
    { onConflict: 'email' },
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const confirmUrl = new URL(`/api/newsletter/confirm?token=${token}`, req.url).toString();
  const delivery = await sendEmail({
    to: email,
    subject: 'Confirm your Manifest subscription',
    html: `<h1>Confirm your Manifest subscription</h1><p>Use the link below to join the weekly research list.</p><p><a href="${confirmUrl}">Confirm subscription</a></p>`,
  });

  if ('skipped' in delivery) {
    return NextResponse.json({ error: 'Email delivery is not configured yet.' }, { status: 503 });
  }

  return NextResponse.json({ ok: true });
}
