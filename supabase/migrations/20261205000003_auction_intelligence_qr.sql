-- Additive foundation for CARAPIS intelligence, provider observability, and QR verification.
-- Safe to run multiple times.

alter table public.auction_reports
  add column if not exists verification_token text;

alter table public.auction_reports
  add column if not exists carapis_vehicle_id text;

alter table public.auction_reports
  add column if not exists intelligence_status text not null default 'not_configured';

alter table public.auction_reports
  add column if not exists intelligence_payload jsonb not null default '{}'::jsonb;

alter table public.auction_reports
  add column if not exists intelligence_updated_at timestamptz;

create unique index if not exists auction_reports_verification_token_idx
  on public.auction_reports (verification_token)
  where verification_token is not null;

create table if not exists public.auction_provider_logs (
  id bigint generated always as identity primary key,
  report_ref text references public.auction_reports(report_ref) on delete set null,
  provider text not null,
  operation text not null,
  status text not null,
  http_status integer,
  error_code text,
  request_id text,
  duration_ms integer,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists auction_provider_logs_report_ref_idx
  on public.auction_provider_logs (report_ref, created_at desc);

create index if not exists auction_provider_logs_provider_idx
  on public.auction_provider_logs (provider, created_at desc);

alter table public.auction_provider_logs enable row level security;
alter table public.auction_provider_logs force row level security;

-- Backfill verification tokens for existing reports (opaque, URL-safe).
update public.auction_reports
   set verification_token = md5(random()::text || clock_timestamp()::text || report_ref || random()::text)
       || md5(clock_timestamp()::text || random()::text || report_ref)
 where verification_token is null;
