-- Japanese auction sheet verification.
--
-- This migration replaces an earlier draft that referenced a non-existent
-- public.orders(id) column and exposed full reports to the anon role through
-- permissive RLS policies. It is safe to run against a fresh database and
-- upgrades a database that already applied the draft.
--
-- Access model: the browser never talks to these tables directly. Every read
-- and write goes through /api/auction/* with the service-role key. RLS is
-- enabled with no public policies, so the anon and authenticated roles cannot
-- enumerate reports, previews or orders.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Reports
-- ---------------------------------------------------------------------------

create table if not exists public.auction_reports (
  report_ref text primary key,
  chassis_number text not null,
  provider text not null default 'jp_sheet_business',
  sandbox boolean not null default false,
  price_bdt integer not null default 800 check (price_bdt >= 0),
  paid boolean not null default false,
  paid_at timestamptz,
  preview jsonb not null default '{}'::jsonb,
  report jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade the earlier draft table in place when it already exists.
alter table public.auction_reports add column if not exists sandbox boolean not null default false;
alter table public.auction_reports add column if not exists price_bdt integer not null default 800;
alter table public.auction_reports alter column price_bdt set default 800;
alter table public.auction_reports add column if not exists paid boolean not null default false;
alter table public.auction_reports add column if not exists paid_at timestamptz;
alter table public.auction_reports add column if not exists preview jsonb not null default '{}'::jsonb;
alter table public.auction_reports add column if not exists report jsonb not null default '{}'::jsonb;
alter table public.auction_reports add column if not exists updated_at timestamptz not null default now();
alter table public.auction_reports drop column if exists order_id;

create index if not exists auction_reports_chassis_idx
  on public.auction_reports (chassis_number, created_at desc);
create index if not exists auction_reports_paid_idx
  on public.auction_reports (paid);

-- ---------------------------------------------------------------------------
-- Orders created by a report purchase
-- ---------------------------------------------------------------------------

create table if not exists public.auction_orders (
  tran_id text primary key,
  report_ref text not null references public.auction_reports (report_ref) on delete cascade,
  amount numeric not null check (amount >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'cancelled')),
  customer_name text,
  mobile text,
  email text,
  val_id text,
  gateway_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Upgrade the earlier draft table in place when it already exists.
alter table public.auction_orders add column if not exists tran_id text;
alter table public.auction_orders add column if not exists report_ref text;
alter table public.auction_orders add column if not exists amount numeric;
alter table public.auction_orders add column if not exists status text;
alter table public.auction_orders add column if not exists customer_name text;
alter table public.auction_orders add column if not exists mobile text;
alter table public.auction_orders add column if not exists email text;
alter table public.auction_orders add column if not exists val_id text;
alter table public.auction_orders add column if not exists gateway_status text;
alter table public.auction_orders add column if not exists created_at timestamptz not null default now();
alter table public.auction_orders add column if not exists updated_at timestamptz not null default now();

-- Relax the draft's mandatory columns so new rows only need the fields the
-- endpoint writes. These columns only exist on the earlier draft table, so
-- each change is guarded for a fresh database.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'auction_orders'
      and column_name = 'order_number'
  ) then
    execute 'alter table public.auction_orders alter column order_number drop not null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'auction_orders'
      and column_name = 'chassis_number'
  ) then
    execute 'alter table public.auction_orders alter column chassis_number drop not null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'auction_orders'
      and column_name = 'total_amount'
  ) then
    execute 'alter table public.auction_orders alter column total_amount drop not null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'auction_orders'
      and column_name = 'customer_name'
  ) then
    execute 'alter table public.auction_orders alter column customer_name drop not null';
  end if;
end $$;

-- Backfill the new columns from the draft columns where they exist.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'auction_orders'
      and column_name = 'total_amount'
  ) then
    execute 'update public.auction_orders set amount = coalesce(amount, total_amount) where amount is null and total_amount is not null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'auction_orders'
      and column_name = 'payment_status'
  ) then
    execute 'update public.auction_orders set status = coalesce(status, payment_status::text) where status is null and payment_status is not null';
  end if;
end $$;

-- ON CONFLICT (tran_id) needs a unique index even when the draft's uuid id
-- remains the physical primary key.
create unique index if not exists auction_orders_tran_id_key
  on public.auction_orders (tran_id);
create index if not exists auction_orders_report_idx
  on public.auction_orders (report_ref);
create index if not exists auction_orders_status_idx
  on public.auction_orders (status, created_at desc);

-- ---------------------------------------------------------------------------
-- RLS: locked down. Only the service role (used by /api/auction/*) may read.
-- ---------------------------------------------------------------------------

alter table public.auction_reports enable row level security;
alter table public.auction_orders enable row level security;

drop policy if exists "Anyone can view auction reports" on public.auction_reports;
drop policy if exists "Authenticated users can manage auction reports" on public.auction_reports;
drop policy if exists "Anyone can view auction orders" on public.auction_orders;
drop policy if exists "Authenticated users can manage auction orders" on public.auction_orders;

revoke all on public.auction_reports from anon, authenticated;
revoke all on public.auction_orders from anon, authenticated;

-- Secure (and leave in place) the draft search audit table if it exists.
do $$
begin
  if to_regclass('public.auction_searches') is not null then
    execute 'alter table public.auction_searches enable row level security';
    execute 'drop policy if exists "Anyone can view auction searches" on public.auction_searches';
    execute 'drop policy if exists "Authenticated users can manage auction searches" on public.auction_searches';
    execute 'revoke all on public.auction_searches from anon, authenticated';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists auction_reports_set_updated_at on public.auction_reports;
create trigger auction_reports_set_updated_at
  before update on public.auction_reports
  for each row execute function public.set_updated_at();

drop trigger if exists auction_orders_set_updated_at on public.auction_orders;
create trigger auction_orders_set_updated_at
  before update on public.auction_orders
  for each row execute function public.set_updated_at();
