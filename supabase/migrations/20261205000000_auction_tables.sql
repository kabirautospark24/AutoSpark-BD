-- Create auction searches table
CREATE TABLE IF NOT EXISTS public.auction_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chassis_number TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'jp_sheet_business',
  result JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create auction reports table
CREATE TABLE IF NOT EXISTS public.auction_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_ref TEXT UNIQUE NOT NULL,
  chassis_number TEXT NOT NULL,
  vehicle_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  formatted_report TEXT,
  provider TEXT NOT NULL DEFAULT 'jp_sheet_business',
  order_id UUID REFERENCES public.orders(id),
  status TEXT NOT NULL DEFAULT 'generated' CHECK (status IN ('generated', 'viewed', 'exported')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  viewed_at TIMESTAMPTZ,
  exported_at TIMESTAMPTZ
);

-- Create auction orders table (orders created from auction verification)
CREATE TABLE IF NOT EXISTS public.auction_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  chassis_number TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  total_amount NUMERIC NOT NULL CHECK (total_amount >= 0),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'cancelled')),
  order_status TEXT NOT NULL DEFAULT 'pending' CHECK (order_status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  provider TEXT NOT NULL DEFAULT 'jp_sheet_business',
  report_ref TEXT,
  sslcz_tran_id TEXT,
  source TEXT NOT NULL DEFAULT 'web',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_auction_searches_chassis ON public.auction_searches (chassis_number);
CREATE INDEX IF NOT EXISTS idx_auction_searches_created ON public.auction_searches (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auction_searches_provider ON public.auction_searches (provider);

CREATE INDEX IF NOT EXISTS idx_auction_reports_chassis ON public.auction_reports (chassis_number);
CREATE INDEX IF NOT EXISTS idx_auction_reports_created ON public.auction_reports (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auction_reports_ref ON public.auction_reports (report_ref);

CREATE INDEX IF NOT EXISTS idx_auction_orders_chassis ON public.auction_orders (chassis_number);
CREATE INDEX IF NOT EXISTS idx_auction_orders_created ON public.auction_orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_auction_orders_provider ON public.auction_orders (provider);
CREATE INDEX IF NOT EXISTS idx_auction_orders_status ON public.auction_orders (payment_status);

-- Row level security
ALTER TABLE public.auction_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auction_orders ENABLE ROW LEVEL SECURITY;

-- Policies for public read access (for search/report viewing)
CREATE POLICY "Anyone can view auction searches"
  ON public.auction_searches FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can manage auction searches"
  ON public.auction_searches FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can view auction reports"
  ON public.auction_reports FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can manage auction reports"
  ON public.auction_reports FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can view auction orders"
  ON public.auction_orders FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can manage auction orders"
  ON public.auction_orders FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  new.updated_at = NOW();
  RETURN new;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS auction_searches_set_updated_at ON public.auction_searches;
CREATE TRIGGER auction_searches_set_updated_at
  BEFORE UPDATE ON public.auction_searches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS auction_reports_set_updated_at ON public.auction_reports;
CREATE TRIGGER auction_reports_set_updated_at
  BEFORE UPDATE ON public.auction_reports
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS auction_orders_set_updated_at ON public.auction_orders;
CREATE TRIGGER auction_orders_set_updated_at
  BEFORE UPDATE ON public.auction_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
