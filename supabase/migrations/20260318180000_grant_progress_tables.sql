-- Ensure API roles can access progress tables (RLS still applies)

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.completed_scenarios TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_simulations TO authenticated;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;


