-- Align the auction report price with the public price (BDT 800).
--
-- The first auction migration created the table with a 499 default. New rows
-- are always priced explicitly by the API from AUCTION_REPORT_PRICE_BDT, but
-- this keeps the column fallback, and any unpaid report created before the
-- price change, consistent so a buyer is never quoted 800 and charged 499.
--
-- Paid reports keep the amount they were settled at.

alter table public.auction_reports
  alter column price_bdt set default 800;

update public.auction_reports
   set price_bdt = 800
 where paid = false
   and price_bdt = 499;
