import { Container, Button, LedgerRow } from '@/components/ui';
import { requireUser, currentProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requireUser('/account');
  const profile = await currentProfile();

  async function logout() {
    'use server';
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/');
  }

  return (
    <Container className="py-14">
      <h1 className="display text-6xl font-bold uppercase">Account</h1>
      <div className="ledger mt-8 max-w-xl p-6">
        <LedgerRow label="Email" value={user.email} />
        <LedgerRow label="Plan" value={profile?.subscription_status || 'free'} />
        <div className="mt-6 flex gap-3">
          {profile?.stripe_customer_id && (
            <form action="/api/stripe/portal" method="post">
              <Button type="submit">Manage billing</Button>
            </form>
          )}
          <form action={logout}>
            <Button type="submit" className="bg-transparent text-ink hover:text-white">Log out</Button>
          </form>
        </div>
      </div>
    </Container>
  );
}
