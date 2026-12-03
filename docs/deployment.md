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

### Private background music

- Connect a dedicated **private** Vercel Blob store in `sin1` to the production project. The SDK uses the environment variables set by the integration: `BLOB_STORE_ID` with Vercel OIDC, or `BLOB_READ_WRITE_TOKEN`. Set the server-only `MUSIC_COUPLE_ID` to the home that should have playback.
- With the project's production Blob credentials in an ignored env file, run `node --env-file=.env.music-upload scripts/upload-music.mjs`. The script streams the original FLAC files from `music/`, skips already-uploaded files on retry, and never writes to the database. Do not put the env file or audio files in Git.
- Before promotion, verify a private blob denies unsigned access and that a signed audio URL returns `206` for a byte range. On the candidate, anonymous requests to `/api/music/<track-id>` must not receive links; the configured home should see **Nhạc nền** after sign-in. `/preview-world` is public and does not receive the hosted catalog.

## Regional release for Vietnam and South Korea

The root `vercel.json` pins the single Vercel Functions region to Singapore (`sin1`). Vercel's CDN still serves static assets independently. Keep Supabase Auth, Postgres, Storage and Realtime on the existing Singapore project. Do not cache authenticated HTML, RSC, or signed media URLs in a shared CDN cache.

### Measure before promotion

1. Inspect the active production alias (`vercel inspect https://our-universe-gamma-brown.vercel.app --scope universe-e0db` or the deployment dashboard). Record the deployment ID, source SHA and Functions region, and verify the Supabase region in its dashboard. Verify dynamic routes such as `/universe` and `/login` against Vercel runtime logs or the function-region component of `x-vercel-id`; the leading CDN PoP and a cached `/` response do not identify the Functions region.
2. From real networks in Vietnam and South Korea, separately record sign-in to usable `/universe`, authenticated `/universe` reload and saving a check-in with a representative photo. Use dedicated accounts in a test couple with comparable fixtures; never write to a real couple. Record in each country the deployment, network, browser, scenario, cold/warm status (unclassified if unknown), TTFB, time until the main UI is usable, photo/submit time where relevant, and errors/timeouts. Use the same browser and network conditions for both runs; aim for at least 100 spaced samples per main scenario and country on test deployments, not a production load test. Use browser network/performance tools for login, RSC, Server Actions, photo upload and image download. Keep raw HARs, auth cookies, tokens, signed URLs and private data out of the repo.
3. Keep the comparison region-only: use equivalent baseline and Singapore builds with the same test data, runtime and environment. Summarize p50/p95 per flow/country, keeping cold and warm runs comparable. If the baseline `/universe` p95 is at least 1 s, target a 25% reduction in that country; otherwise stay below 1 s with no more than 10% regression. Require no increase in failures/timeouts and no more than 10% regression in login/check-in p95. A one-off anonymous request is a routing probe, not an authenticated baseline.
4. If the region-only comparison misses the target, add sampled duration-only timings for auth, the `refresh_*` RPCs, query fan-out, URL signing and photo uploads. Don't log user IDs, credentials, signed URLs, or payloads. In `src/app/universe/page.tsx`, check SQL dependencies (in particular milestones before cosmic events) before combining or deferring RPCs. In `src/components/universe-view.tsx`, measure bursts before coalescing `router.refresh()` and verify both partners still see changes. Optimize signing, queries or media only if measurements point there. Re-test on the same fixtures, including capsule locks and blind submissions.

Initial routing check (2026-12-03): production deployment `dpl_CMKSwEFSZLc4AMogmZK8ujy5cPTu`, SHA `1144b9714d63a621e382a2f820384206ee036f96`, was reported by Vercel in `iad1`. A single anonymous `/universe` request returned `x-vercel-id: sin1::iad1::…`, redirected to `/login` and had 422 ms TTFB. This confirms the cross-region route for that request; it is not evidence of authenticated performance in either country.

### Stage, release, and roll back

1. In a clean checkout, link the existing Vercel project. Build a CLI preview from the PR revision for regional tests; verify it is in `sin1`. Check sign-in/session refresh and callback, both partners seeing Realtime updates, check-in/photo access, and cross-couple denial. Use preview/test data and approved callback URLs. `NEXT_PUBLIC_APP_URL` determines where confirmation links send users; a link landing back on production does not verify the candidate callback.
2. After lint, typecheck, build, DB/RLS tests, the skill loop and required PR CI are green, merge through GitHub. From the merged `main` SHA, run `vercel deploy --prod --skip-domain`. Inspect the resulting ID, `READY` status and `sin1` placement; confirm the public alias still serves the previous deployment. Repeat auth, callback and read smoke tests against the staged URL from both countries, using the test couple and confirming the browser stays on the candidate. Verify responses with session/private data are not shared-cache hits.
3. After the measured acceptance criteria and smoke tests pass, run `vercel promote <staged-deployment-id-or-url>`; verify the public alias and `sin1` with a dynamic request. Keep the previous production deployment ID and its link in the release record. Confirm `vercel rollback --help` and inspect the previous deployment before promotion. Watch errors/timeouts and regional p95 for the first 24 hours; if release criteria regress, run `vercel rollback <previous-production-id-or-url>`, verify the alias and login, and check future production assignment settings before deploying again.
4. A region-only release never runs `supabase db push`, `migration repair`, or the one-time couple data wipe. Vercel rollback does not revert Supabase data or SQL. Before any separately reviewed SQL change, verify migration history and test it on a disposable DB; explicitly exclude destructive SQL.

If Singapore compute still misses the target after measured application improvements, benchmark a separate Seoul (`icn1`) deployment, including its connection back to Singapore, from both countries. Consider always-on Singapore compute only if cold starts are the measured problem. Paid infrastructure or a Supabase move is a separate decision and requires validated Auth/Storage migration, data reconciliation and rollback.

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

`supabase/migrations/20261203100000_wipe_couple_data_keep_accounts.sql` removes every couple and all rows that hang off `couple_id` (memories, check-ins, care boxes, invitations, and the rest). `auth.users` and `public.profiles` are left in place so people can sign in with the same email and password and create a new home from `/couple/new`. The migration runs `private.wipe_couple_data_keep_accounts()` once; to wipe again later, run `select * from private.wipe_couple_data_keep_accounts();` in the SQL Editor. It does not delete files in the private `universe-media` bucket — clear that bucket in Dashboard → Storage before real-user testing if old photos should not appear in signed URLs.

Apply `supabase/migrations/20261203150000_personal_time_quick_mood.sql` before deploying Phase 6. This migration adds a nullable profile preference and two RPCs; it does not wipe any data. Check migration history first. If the wipe migration is still pending, do not use a blanket `db push` to release this feature; apply only the Phase 6 SQL and record that version as applied after verifying it.
