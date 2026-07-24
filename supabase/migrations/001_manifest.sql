create extension if not exists pgcrypto;
create table public.profiles(id uuid primary key references auth.users(id) on delete cascade,email text not null,created_at timestamptz default now(),subscription_status text not null default 'free' check(subscription_status in('free','pro')),stripe_customer_id text unique,stripe_subscription_id text unique,is_admin boolean not null default false);
create table public.suppliers(id uuid primary key default gen_random_uuid(),name text not null,region text not null,ship_time_min int not null check(ship_time_min>=0),ship_time_max int not null check(ship_time_max>=ship_time_min),min_order_qty int not null default 1,reliability_score int not null check(reliability_score between 0 and 100),notes text not null,last_checked_at timestamptz not null default now());
create table public.picks(id uuid primary key default gen_random_uuid(),title text not null,category text not null,image_url text,landed_cost numeric(10,2) not null,tariff_rate numeric(6,2) not null default 0,tariff_exposure numeric(10,2) not null default 0,retail_price numeric(10,2) not null,margin_percent numeric(6,2) not null,saturation_level text not null check(saturation_level in('low','medium','high')),sourcing_country text not null,supplier_id uuid references public.suppliers(id) on delete set null,methodology_notes text not null,published_at timestamptz not null default now(),is_pro_only boolean not null default false);
create table public.tariff_rates(id uuid primary key default gen_random_uuid(),sourcing_country text not null unique,rate_percent numeric(6,2) not null,updated_at timestamptz not null default now(),source_note text not null);
create table public.watchlist_items(id uuid primary key default gen_random_uuid(),user_id uuid not null references public.profiles(id) on delete cascade,pick_id uuid not null references public.picks(id) on delete cascade,added_at timestamptz not null default now(),notes text not null default '',unique(user_id,pick_id));
create table public.newsletter_subscribers(id uuid primary key default gen_random_uuid(),email text not null unique,subscribed_at timestamptz not null default now(),confirmed boolean not null default false,confirmation_token uuid unique);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$begin insert into public.profiles(id,email,is_admin) values(new.id,new.email,lower(new.email)=any(string_to_array(lower(coalesce(current_setting('app.admin_emails',true),'')),',')));return new;end;$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
alter table public.profiles enable row level security;alter table public.suppliers enable row level security;alter table public.picks enable row level security;alter table public.tariff_rates enable row level security;alter table public.watchlist_items enable row level security;alter table public.newsletter_subscribers enable row level security;
create policy "profiles own read" on public.profiles for select using(auth.uid()=id);create policy "profiles own update" on public.profiles for update using(auth.uid()=id);
create or replace function public.is_free_pick(pick_uuid uuid) returns boolean
language sql stable security definer set search_path=public as $$
  select exists(
    select 1 from (select id from public.picks order by published_at desc limit 2) newest
    where newest.id=pick_uuid
  );
$$;

create policy "free newest picks or pro archive" on public.picks for select using(
  public.is_free_pick(id) or exists(
    select 1 from public.profiles p
    where p.id=auth.uid() and (p.subscription_status='pro' or p.is_admin)
  )
);

create policy "pro supplier access" on public.suppliers for select using(
  exists(select 1 from public.profiles p where p.id=auth.uid() and (p.subscription_status='pro' or p.is_admin))
);
create policy "public tariffs read" on public.tariff_rates for select using(true);

create or replace function public.get_pick_archive_previews()
returns table(
  id uuid,title text,category text,image_url text,landed_cost numeric,tariff_rate numeric,
  tariff_exposure numeric,retail_price numeric,margin_percent numeric,saturation_level text,
  sourcing_country text,supplier_id uuid,methodology_notes text,published_at timestamptz,
  is_pro_only boolean,preview_only boolean
) language sql stable security definer set search_path=public as $$
  with ranked as (
    select p.*,row_number() over(order by p.published_at desc) as position from public.picks p
  )
  select r.id,r.title,r.category,r.image_url,
    case when r.position<=2 then r.landed_cost else 0 end,
    case when r.position<=2 then r.tariff_rate else 0 end,
    case when r.position<=2 then r.tariff_exposure else 0 end,
    case when r.position<=2 then r.retail_price else 0 end,
    case when r.position<=2 then r.margin_percent else 0 end,
    r.saturation_level,r.sourcing_country,
    case when r.position<=2 then r.supplier_id else null end,
    case when r.position<=2 then r.methodology_notes else 'Pro research filing' end,
    r.published_at,(r.position>2), (r.position>2)
  from ranked r order by r.published_at desc;
$$;

create or replace function public.get_supplier_preview(region_filter text default null,max_ship_days int default null)
returns setof public.suppliers language sql stable security definer set search_path=public as $$
  select * from public.suppliers
  where (region_filter is null or region=region_filter)
    and (max_ship_days is null or ship_time_max<=max_ship_days)
  order by reliability_score desc limit 3;
$$;

grant execute on function public.get_pick_archive_previews() to anon,authenticated;
grant execute on function public.get_supplier_preview(text,int) to anon,authenticated;
grant execute on function public.is_free_pick(uuid) to anon,authenticated;
create policy "watchlist own all" on public.watchlist_items for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "admins manage picks" on public.picks for all using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin)) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin));
create policy "admins manage suppliers" on public.suppliers for all using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin)) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin));
create policy "admins manage tariffs" on public.tariff_rates for all using(exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin)) with check(exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin));
insert into public.suppliers(name,region,ship_time_min,ship_time_max,min_order_qty,reliability_score,notes) values
('Northstar Fulfillment','US',3,6,1,91,'Domestic warehouse with stable tracking performance.'),('Pearl River Direct','China',7,12,1,84,'Broad catalog; verify stock before scaling.'),('EuroHub Commerce','EU',4,8,5,88,'Strong EU delivery coverage and documented returns process.'),('Maple Source Co.','Canada',4,7,1,87,'Reliable North American option for home and pet niches.'),('Pacific Bridge','China',8,15,10,79,'Competitive unit costs; longer peak-season delivery risk.'),('Sunbelt Wholesale','US',2,5,12,93,'Fast domestic shipping with higher wholesale minimums.');
insert into public.tariff_rates(sourcing_country,rate_percent,source_note) values('United States',0,'Domestic sourcing baseline.'),('China',25,'Illustrative research rate; verify HTS classification before decisions.'),('Canada',0,'Illustrative USMCA-eligible baseline; product rules vary.'),('European Union',6.5,'Illustrative blended estimate; classification varies.'),('Vietnam',8,'Illustrative estimate; verify product-specific rate.');
with s as(select id,name from public.suppliers) insert into public.picks(title,category,landed_cost,tariff_rate,tariff_exposure,retail_price,margin_percent,saturation_level,sourcing_country,supplier_id,methodology_notes,published_at,is_pro_only) values
('Rechargeable fabric shaver','Home care',8.40,25,1.68,29.99,39.7,'medium','China',(select id from s where name='Pearl River Direct'),'Demand supported by repeatable before-and-after creative. Margin includes estimated tariff and paid acquisition allowance.',now(),false),
('Travel compression cube set','Travel',13.20,8,1.06,44.00,47.1,'medium','Vietnam',(select id from s where name='Pacific Bridge'),'Useful evergreen angle with bundle-friendly economics and moderate creative saturation.',now()-interval '7 days',false),
('No-spill pet water bottle','Pet',9.75,0,0,32.00,44.5,'high','United States',(select id from s where name='Sunbelt Wholesale'),'Strong utility but high saturation. Only viable with differentiated creative and domestic-shipping promise.',now()-interval '14 days',true),
('Magnetic cable organizer kit','Office',5.80,25,1.16,24.00,46.0,'medium','China',(select id from s where name='Pearl River Direct'),'Compact shipping profile and bundle potential. Validate adhesive quality before scaling.',now()-interval '21 days',true),
('Fold-flat car trunk organizer','Auto',17.40,0,0,49.99,43.2,'low','Canada',(select id from s where name='Maple Source Co.'),'Lower saturation and broad vehicle fit. Product quality and collapsed dimensions were prioritized.',now()-interval '28 days',true),
('Rechargeable reading light','Books',7.60,6.5,0.49,27.00,42.3,'medium','European Union',(select id from s where name='EuroHub Commerce'),'Clear use case, giftable, and low return-risk if brightness claims remain conservative.',now()-interval '35 days',true);

-- First-party analytics
create table if not exists public.analytics_events(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  anonymous_id text not null,
  session_id text not null,
  event_name text not null,
  path text not null,
  referrer text,
  element_text text,
  element_href text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_at_idx on public.analytics_events(created_at desc);
create index if not exists analytics_events_name_idx on public.analytics_events(event_name);
create index if not exists analytics_events_path_idx on public.analytics_events(path);
alter table public.analytics_events enable row level security;
create policy "anyone can insert analytics" on public.analytics_events for insert with check(true);
create policy "admins can read analytics" on public.analytics_events for select using(
  exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin)
);
