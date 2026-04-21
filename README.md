# CyberGuard Quest Guardians

## Features
- **Auth-gated app**: when logged out, only `/` (Landing) and `/auth` are accessible; all other pages require login.
- **Interactive Simulations**: phishing, malware, AI-fraud, and more scenarios with multiple-choice decisions and instant explanations.
- **AI Scam Lab** (`/ai-simulate`): realistic scam scenario generation via a Supabase Edge Function (`generate-scam-scenario`), supporting **text** and **voice transcript** modes.
- **Adaptive Difficulty**: adjusts difficulty/time pressure based on user performance.
- **Real-world Case Studies** (`/case-studies`): replay walkthrough + interactive decision flows with feedback.
- **Daily Challenges** (`/daily-challenge`): 3 daily missions that change every day and are saved to the database.
- **Real Leaderboard from DB** (`/leaderboard`): ranks users from `profiles.total_points` (no mock leaderboard).
- **Profile Page** (`/profile`):
  - view/edit display name (`profiles.display_name`)
  - upload avatar from device (Supabase Storage `avatars` bucket)
  - show earned badges, simulations completed, and user rank
- **Accessibility (per-user toggles, stored in DB)**:
  - Screen Reader Announcements (ARIA live region)
  - Voice Guidance (Web Speech `speechSynthesis`)
  - High contrast + Color-blind friendly palettes

## Routes
- Public: `/` , `/auth`
- Protected: `/dashboard`, `/simulate`, `/ai-simulate`, `/daily-challenge`, `/case-studies`, `/case-studies/:id`, `/leaderboard`, `/profile`

## Tech Stack
- Vite + React + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase (Auth, Postgres + RLS, Storage, Edge Functions)

## Local Development
1. Install dependencies:
   ```sh
   npm i
   ```
2. Create/update `.env` with:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Start dev server:
   ```sh
   npm run dev
   ```

## Supabase Setup (required for full functionality)
1. Link the Supabase CLI to your project:
   ```sh
   supabase link
   ```
2. Push DB migrations (tables, RLS policies, avatar column, storage bucket/policies, etc.):
   ```sh
   supabase db push
   ```
3. Deploy the Edge Function used by AI Lab:
   ```sh
   supabase functions deploy generate-scam-scenario
   ```
4. Ensure the Edge Function secret exists:
   - secret name: `open_api`
   - value: your **OpenRouter** API key (must match the function’s expected format)

## Notes
- Progress is stored server-side in:
  - `profiles`
  - `completed_scenarios`
  - `ai_simulations`
- Avatars are stored in Supabase Storage bucket `avatars`.
