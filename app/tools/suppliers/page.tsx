import { Container, LedgerRow } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { currentProfile } from '@/lib/auth';
import type { Supplier } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ region?: string; maxShipDays?: string }> }) {
  const q = await searchParams;
  const [supabase, profile] = await Promise.all([createClient(), currentProfile()]);
  const isPro = profile?.subscription_status === 'pro' || profile?.is_admin;

  let data: Supplier[] = [];
  let error: { message: string } | null = null;

  if (isPro) {
    let query = supabase.from('suppliers').select('*').order('reliability_score', { ascending: false });
    if (q.region) query = query.eq('region', q.region);
    if (q.maxShipDays) query = query.lte('ship_time_max', Number(q.maxShipDays));
    const result = await query;
    data = (result.data || []) as Supplier[];
    error = result.error;
  } else {
    const result = await supabase.rpc('get_supplier_preview', {
      region_filter: q.region || null,
      max_ship_days: q.maxShipDays ? Number(q.maxShipDays) : null,
    });
    data = (result.data || []) as Supplier[];
    error = result.error;
  }

  return (
    <Container className="py-14">
      <h1 className="display text-6xl font-bold uppercase">Supplier directory</h1>
      <form className="mt-8 flex flex-wrap gap-3">
        <input name="region" defaultValue={q.region} placeholder="Region" className="border border-ink bg-white/60 p-3" />
        <input name="maxShipDays" defaultValue={q.maxShipDays} placeholder="Max ship days" type="number" className="border border-ink bg-white/60 p-3" />
        <button className="bg-ink px-5 text-paper">Filter</button>
      </form>
      {error && <p className="mt-6 text-stamp">Could not load suppliers: {error.message}</p>}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {data.map((x) => (
          <div className="ledger p-6" key={x.id}>
            <h2 className="display text-3xl font-bold uppercase">{x.name}</h2>
            <LedgerRow label="Region" value={x.region} />
            <LedgerRow label="Shipping" value={`${x.ship_time_min}-${x.ship_time_max} days`} />
            <LedgerRow label="MOQ" value={x.min_order_qty} />
            <LedgerRow label="Reliability" value={`${x.reliability_score}/100`} />
            <p className="mt-4 text-sm text-ink/65">{x.notes}</p>
          </div>
        ))}
      </div>
      {!isPro && <p className="mt-8 border border-stamp p-5 font-semibold text-stamp">Free preview shown. Upgrade to Pro for the full directory.</p>}
    </Container>
  );
}
