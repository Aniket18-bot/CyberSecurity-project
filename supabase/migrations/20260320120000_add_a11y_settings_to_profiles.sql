-- Accessibility / onboarding user preferences
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS screen_reader_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS voice_guidance_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS high_contrast_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS color_blind_enabled boolean NOT NULL DEFAULT false;

