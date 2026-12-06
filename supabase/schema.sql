-- Run this SQL in your Supabase project's SQL Editor to create the portfolio table.
CREATE TABLE IF NOT EXISTS public.portfolio_state (
  id TEXT PRIMARY KEY,
  profile JSONB NOT NULL DEFAULT '{}'::jsonb,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep direct public writes disabled; server API routes write using SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.portfolio_state ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of portfolio_state" ON public.portfolio_state;
CREATE POLICY "Allow public read of portfolio_state"
  ON public.portfolio_state
  FOR SELECT
  TO anon, authenticated
  USING (true);
