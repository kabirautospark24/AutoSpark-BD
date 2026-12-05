-- Credit-safe JP Sheet full-report retrieval.
--
-- A full JP Sheet report costs one credit. The report endpoint must be able to
-- (a) re-open a purchased report with the provider's durable report id for
-- free, and (b) claim a paid fetch so concurrent requests/reloads cannot spend
-- duplicate credits. These columns are additive and safe to run repeatedly.

alter table public.auction_reports
  add column if not exists provider_report_id text;

alter table public.auction_reports
  add column if not exists full_report_attempted_at timestamptz;

alter table public.auction_reports
  add column if not exists full_report_attempts integer not null default 0;

alter table public.auction_reports
  add column if not exists full_report_error text;

create index if not exists auction_reports_provider_report_id_idx
  on public.auction_reports (provider_report_id)
  where provider_report_id is not null;

comment on column public.auction_reports.provider_report_id is
  'Durable JP Sheet report_id. GET /report?id=<id> re-opens it without a credit.';

comment on column public.auction_reports.full_report_attempted_at is
  'Last paid provider fetch attempt. Used as a cooldown to avoid duplicate credits.';

comment on column public.auction_reports.full_report_error is
  'Last sanitized provider error for the paid full-report fetch.';
