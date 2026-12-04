ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS reel_urls JSONB NOT NULL DEFAULT '[]'::jsonb;
