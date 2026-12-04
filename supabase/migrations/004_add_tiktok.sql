ALTER TABLE public.business_settings
  ADD COLUMN IF NOT EXISTS tiktok TEXT NOT NULL DEFAULT 'https://www.tiktok.com/@ardaressmidesigner';
