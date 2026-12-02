# Phase 0 Supabase environment

## Development project

- Project: Our Universe, in Duc-267's Org (Free plan). The app is now branded "Our Little Home" (2026-12-02); the Supabase, Vercel, and GitHub project names, the `/universe` route, and the `universe-media` bucket keep the old name.
- Project ref: `etfqfpgnkpymmivftsig`
- Region: Southeast Asia (Singapore)
- Public project URL: `https://etfqfpgnkpymmivftsig.supabase.co`
- Local app URL: `http://localhost:3000`
- Authentication redirect allowlist: `http://localhost:3000/**`
- Email provider and email confirmation: enabled
- Confirm signup email template: the Free plan's default email service does not allow editing the template. Its link verifies the email at Supabase, then redirects to `/auth/callback?next=...`. When the link opens in a different browser, the PKCE verifier cookie is absent; the callback then asks the user to sign in with the password they created. If custom SMTP is configured later, replace the confirmation link with `<a href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email">Confirm your email</a>` so the callback can verify the token and create a session across browsers.
- Data API: enabled; automatic exposure of new tables: disabled; automatic RLS: enabled

## Production hosting

- Host: Vercel Hobby, team `universe-e0db`, project `our-universe` (framework preset Next.js)
- Production URL: `https://our-universe-gamma-brown.vercel.app`
- First deployed on 2026-10-18 from `main` at `d618815` with the Vercel CLI. The project is not connected to GitHub, so pushes to `main` do not deploy automatically.
- Environment variables (production, preview, development): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_APP_URL` (the production URL above). All three are public values.
- Vercel Authentication (deployment protection) is turned off so the couple can open the site without a Vercel account.
- Sign-up confirmation links redirect to `<NEXT_PUBLIC_APP_URL>/auth/callback`. Add `https://our-universe-gamma-brown.vercel.app/**` to the Supabase authentication redirect allowlist, or confirmation emails from the production site will be rejected.

Do not put database passwords or secret/service-role API keys in this repository. The local app reads only the project URL and publishable key from ignored `.env.local`.

## Migration history

On 2026-10-08, `supabase/migrations/20261008000100_phase0_foundation.sql` was applied to this new project through the Dashboard SQL Editor. The editor reported `Success. No rows returned.` SQL Editor did not record it in the CLI migration history. On 2026-10-09, after verifying the Phase 0 tables and RLS in the live project, the Supabase CLI linked the project and recorded the existing migration with `migration repair 20261008000100 --status applied`. A subsequent `migration list` showed `20261008000100` in both the local and remote columns.

To verify the migration history before any future schema changes:

```sh
supabase migration list
```

`migration repair` updated history only; it did not re-run the SQL. See the [Supabase migration guidance](https://supabase.com/docs/guides/deployment/database-migrations#diagnosing-and-fixing-sync-errors).

For later schema changes, add a new versioned migration and apply it through the CLI so history stays in sync. Do not re-run the initial migration on this project.

## Phase 1 migration

`supabase/migrations/20261011145341_phase1_universe_memories.sql` adds `memories`, `relationship_events`, and `cosmic_objects` with their RLS policies and private functions. Verify history, then apply it through the CLI so the recorded history stays in sync:

```sh
supabase migration list
supabase db push
```

`supabase/migrations/20261013231000_memory_icons.sql` adds `memories.icon` and replaces the memory create/update functions. Apply it with `supabase db push` before creating memories in the updated app. Existing memories receive the icon that matches their category.

`supabase/migrations/20261013233000_phase2_checkins.sql` adds daily check-ins and, when the Supabase realtime publication exists, includes `daily_checkins` and `cosmic_objects` in it. Apply it with `supabase db push` before using check-ins.

`supabase/migrations/20261014140000_phase1_photos_capsules.sql` adds memory photos, secret capsules, and the private `universe-media` bucket. Apply it with `supabase db push` before attaching photos or sealing capsules. The bucket stays private: members receive short-lived signed URLs, and capsule images stay unreadable until the capsule is opened.

`supabase/migrations/20261014153000_phase2_same_moment.sql` adds optional check-in photos, Same Moment invitations, blind submissions, and twin stars. Apply it with `supabase db push` before starting a Same Moment.

`supabase/migrations/20261015120000_phase3_moons_milestones.sql` adds anniversary moons and 100/365-day milestones. Apply it with `supabase db push` before expecting moons on `/universe`.

`supabase/migrations/20261015200000_phase3_quests.sql` adds couple quests, submissions, and quest rewards. Apply it with `supabase db push` before starting quests.

`supabase/migrations/20261015210000_phase3_trips.sql` adds trips, memory links, and significant-trip planets. Apply it with `supabase db push` before creating trips.

`supabase/migrations/20261015220000_phase3_constellations.sql` adds named constellations and member-star links. Apply it with `supabase db push` before grouping stars.

`supabase/migrations/20261015230000_phase3_memory_gravity.sql` adds a derived gravity score on memory stars. Apply it with `supabase db push` before expecting gravity on `/universe`.

`supabase/migrations/20261015240000_phase3_cosmic_events.sql` adds one sky event per milestone. Apply it with `supabase db push` before expecting auroras, meteor showers, or planet blooms.

`supabase/migrations/20261015250000_phase3_future_dreams.sql` adds future dreams and distant objects that become memories when completed. Apply it with `supabase db push` before saving dreams.

Verified on 2026-10-12: after applying the migration, the Data API already serves all three tables — `GET /rest/v1/<table>` with the publishable key returns the 42501 privilege error for the anon role (table found, denied by design), not the PGRST205 "Could not find the table" error that missing or unexposed tables return. No dashboard exposure step is required; `/universe` reads these tables with the authenticated role.

`supabase/migrations/20261018120000_phase4_ai_archivist.sql` adds `archive_summaries` and the private functions that fill it. It was applied to this project from the `phase-4-ai-archivist` branch (PR #22). That PR was closed without merging on 2026-12-02, but the file is kept here so the local migration list matches the remote history; `supabase db push` refuses to run when a remote migration is missing locally. The table stays in the database and the app does not read it.

`supabase/migrations/20261202100000_phase5_animal_companions.sql` adds `profiles.animal` and widens the check-in mood list from eight to thirteen. It only adds a nullable column and relaxes a constraint, so the previously deployed app keeps working before and after it is applied. Apply it with `supabase db push` before the animal picker or the new moods are used.

`supabase/migrations/20261202110000_phase5_care_boxes.sql` adds `daily_checkins.space_until`, the `checkin_cares` table with its row security and functions, replaces `save_checkin` with a three-argument version (`p_space_until` defaults to null, so existing two-argument calls still work), and extends the media path policies for `<couple>/care/<check-in>/`. Apply it with `supabase db push` (or the SQL Editor, then `supabase migration repair 20261202110000 --status applied`) before using the care boxes or the "need space" end time. Without it, saving a check-in that passes the new argument fails.
