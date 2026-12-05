-- Store the upstream JP Sheet reference so a paid report can fetch the full
-- sheet (1 credit) only after payment is verified.
alter table public.auction_reports
  add column if not exists provider_ref text;

alter table public.auction_reports
  add column if not exists full_report_fetched boolean not null default false;

-- Existing sandbox/demo rows already contain the full sheet.
update public.auction_reports
   set full_report_fetched = true
 where sandbox = true
    or coalesce((report -> 'sheet' ->> 'sheetTranslation'), '') <> '';
