# Architecture Notes

## Layers
- Dependency direction: requirements/docs -> skill scripts -> hook/CI entrypoints.
- Forbidden reverse dependencies: skill scripts must not modify docs or git state; hooks and CI only orchestrate checks.

### Application (Phase 0)
- Browser UI -> Next.js App Router routes and server actions -> Supabase Auth/PostgreSQL. The browser may use only the public Supabase key and user-scoped access; it never receives a service-role key.
- PostgreSQL constraints and Row Level Security (RLS) are the final authorization boundary for couple data. UI route guards improve navigation but do not grant access.
- Server-only invitation operations call narrowly scoped database functions. Invitation acceptance and membership changes happen in one database transaction.
- Phase 1's 3D universe and photo pipeline attach to this foundation later; they do not determine Phase 0's authentication or membership rules.

### Application (Phase 1)
> **Superseded 2026-12-02.** The bullets in the Phase 1–3 sections that describe the canvas scene, 3D projection, stars, moons, planets, constellation lines, and sky events record how the data model was first drawn. The app no longer draws any of them: `/universe` is the SVG home yard described under "Phase 5 — living world". The data model, RPCs, and RLS described here are unchanged.

- `/universe` renders a dependency-free canvas scene: a rose-gold nebula, a central planet with a tilted ring, a decorative background starfield, and one persistent star per memory. Memory stars take their hue from category. Stars are projected with a lightweight 3D rotation and stay at the position stored at creation time. Later object types (moons, comets, twin stars, constellation lines) should be extra draw passes on the same projector.
- Memory writes go through `private.create_memory`, `private.update_memory`, and `private.delete_memory`. Creation inserts the memory, its `MEMORY_CREATED` relationship event, and its star in one transaction. Updates are author-only and refresh the star's type, scale, and brightness when importance changes; they never move the star. Deletion removes the event and star with the memory.
- The first Universe Engine rule maps importance to visuals: importance >= 8 renders `BRIGHT_STAR` with higher brightness and scale; other memories render `STAR`.
- The scene supports pointer, touch, and keyboard camera controls, and the page keeps a semantic, keyboard-operable star list and native detail dialog for accessibility. `prefers-reduced-motion` disables idle drift and twinkle.
- Relationship age and the next-anniversary countdown derive from the couple's relationship start date interpreted in the configured IANA timezone.
- Memory photos are resized in the browser and stored in the private `universe-media` bucket. The canvas never loads them. Lists and memory detail use signed thumbnail URLs; the optimized image is signed only when someone opens it.
- A secret capsule's title, message, and image path live in `capsule_contents`. RLS shows that row to the creator and, after opening, to both members. The partner can still see the capsule row and its `COMET` before then.

### Application (Phase 2)
- A daily check-in is one row per member per local date. `private.save_checkin` computes that date from `now()` in the couple timezone and upserts the mood and optional note. Both of today's moods tint the canvas and choose the duck's pose. One mood uses that pose. Two different moods alternate, and their tints stack. No check-in leaves a curious, unhurried duck. The pose is not a relationship score.
- `/universe` subscribes to Supabase realtime changes on `cosmic_objects`, `daily_checkins`, `capsules`, `memory_photos`, `same_moments`, `same_moment_submissions`, and `milestones` for the couple and refreshes the server render. A failed subscription still leaves the saved rows visible after reload. A star that appears after the first paint, including one opened with `?star=`, plays a short birth ring unless reduced motion is requested.
- A Same Moment is one open invitation per couple, with a two-hour window and a blind flag. Submissions stay unread by the partner until that partner submits when blind mode is on. The second submission creates one relationship event and two `TWIN_STAR` objects. The open invitation on `/universe` is the notification.

### Application (Phase 3 — moons and milestones)
- `private.refresh_milestones` runs on `/universe` load. It reads `relationship_start_date` and the couple timezone, then inserts missing `milestones` rows for each completed calendar anniversary and for 100 / 365 days together. Anniversary rows also create one `MOON` cosmic object and an `ANNIVERSARY_REACHED` event. Day rows create a `MILESTONE_REACHED` event only. Unique `(couple_id, kind, key)` and one-moon-per-milestone indexes keep refreshes idempotent.
- Anniversary dates clamp short months the same way as `src/features/couple/age.ts` (Feb 29 becomes Feb 28 in non-leap years). Moon positions are deterministic from the milestone id and anniversary number and are drawn as an extra canvas pass.

### Application (Phase 3 — quests)
- A couple may have one open `quests` row at a time. Publishing copies a fixed catalog entry (title, instructions, response type, reward kind) and a 48-hour expiry. Each member submits once through `private.submit_quest`; photo responses reuse the private media bucket under `<couple>/quests/...`.
- Both submissions complete the quest, write `QUEST_COMPLETED`, and create one `QUEST_REWARD` cosmic object whose `metadata.reward_kind` is fragment, asteroid, flower, nebula, or special star. Expiry with fewer than two submissions marks the quest incomplete and creates no reward. `/universe` calls `refresh_quests` and draws rewards as an extra canvas pass.

### Application (Phase 3 — trips)
- `trips` store destination, start/end dates, optional note, and a `significant` flag. `trip_memories` links existing couple memories (and therefore their photos) to a trip. Marking significant runs `private.sync_trip_planet`, which upserts a `TRIP_PLANET` event and one `PLANET` cosmic object; unmarking removes both. Planets are drawn as an extra canvas pass and open trip detail.

### Application (Phase 3 — constellations)
- `constellations` name a group of existing memory stars; `constellation_members` requires at least two memories from the same couple. There is no new cosmic object type — the canvas draws soft closed lines through the member stars' stored positions and opens the collection detail on select. Deleting a memory cascades the membership row away.

### Application (Phase 3 — memory gravity)
- `private.refresh_memory_gravity` runs on `/universe` load and writes a 0–100 `gravity` score onto each memory star. The score is manual importance times 6, plus 6 per photo and per constellation or trip link, each capped at four. It does not rewrite the memory row and does not move the stored orbit. The canvas uses the score only to scale and fade the sticker.

### Application (Phase 3 — cosmic events)
- `private.refresh_cosmic_events` inserts one `cosmic_events` row per milestone. Anniversaries are an aurora, 100 days a meteor shower, and 365 days a planet bloom. The unique milestone key makes a second refresh a no-op. The canvas plays that sky only when the couple's local today matches `event_date`.

### Application (Phase 3 — future dreams)
- `future_dreams` stores a title, optional description, optional target date, a memory category, and status `dream`, `planned`, or `completed`. Creating one writes `DREAM_RECORDED` and a single `DISTANT_OBJECT` placed beyond the memory-star band. Planning keeps that same object.
- Marking it completed calls `private.create_memory` (importance 5) and deletes the dream event, so the distant object leaves and a normal star remains. The dream row stays and points at `memory_id`. A completed dream cannot be edited or deleted. Open dreams can be deleted, which removes the distant object.

### Application (Phase 5 — living world, "Our Little Home")
- The interface drops the space theme. `/universe` is a flat, full-viewport daytime yard drawn in SVG (`home-scene.tsx`): a house, a plans board, a mailbox, a garden bed, and a pond with the duck (`duck.tsx`), over a CSS sky with sun, clouds, and hills. There is no canvas and no camera.
- Each of the eleven most recent memories is a clickable flower in the garden. Its saved icon selects a petal silhouette and appears in the center, its category supplies the petal color, and its importance scales the bloom without resizing the button. Favorites (8+) also have a golden accent. The remaining memories are counted and listed in the Garden drawer. Pinned trips, open dreams, and an open quest show as notes on the board. A ready capsule raises the mailbox flag.
- Today's moods pick the sky (`data-weather`: warm, clear, rain, restless, still, tender) and the duck's pose. A milestone celebration day drops confetti.
- The yard sizes itself with container queries in the space left by the header, dock, and drawer, so no JavaScript measures the viewport.
- A zone dock replaces the old side column. Pond, Garden, Plans, Home, and Mailbox open a drawer that restyles the existing panels. Dots mark an open Same Moment, an open quest, or a ready capsule — never a check-in nag. Escape closes the drawer and restores focus.
- Only display copy changed: memory stars read as memories and flowers, constellations as albums, significant trips as pinned trips, moons as anniversaries, cosmic events as celebrations. Table names, object types, RPCs, routes, and query parameters are unchanged.
- `/preview-world` is a public fixture page for visual QA of the empty and populated yard without auth.

### Application (Phase 5 — animal companions)
- Each member has an animal, `duck` or `frog`, in `profiles.animal` (nullable). A null value resolves to a duck for the creator and a frog for the partner (`src/features/pets/animals.ts`). The column rides on the existing profile policies: members read their partner's profile, and `grant update (animal)` plus the own-row policy let a member change only their own. A member of another couple reads nothing. There is no new table and no realtime channel; a partner sees a change on their next load.
- Check-in moods grew from eight to thirteen (angry, sulky, playful, cozy, thankful). The mood list lives in three places that must stay equal: `src/features/checkin/moods.ts`, the `daily_checkins_mood_check` constraint, and `private.save_checkin`. Migration `20261202100000_phase5_animal_companions.sql` replaces the constraint and the function body.
- One pure function, `directPair(myMood, theirMood)` in `src/features/pets/scene.ts`, turns the two moods into an act (`swim`, `comfort`, `chase`, `sulk`, `space`, `gift`, `snuggle`, `play`, `idle`, `solo`), the animal the act is about, and a pose for each animal. The first matching rule wins: angry, sulky, need space, sad or stressed, tired, thankful, cozy or miss you, playful, both cheerful, else idle. `describePair` writes the one-sentence screen reader caption and never says who is upset.
- `home-scene.tsx` renders both animals (`pet.tsx`, one SVG per animal sharing class hooks `pet-bob`, `pet-head`, `pet-wing`, `pet-eye`) in `.home-pets[data-act]`. Each animal is a `.pet-slot` with `data-slot="primary|other"`; CSS keyframes in `globals.css` move the slots (a gentle swim loop, a play loop, a chase loop that always ends side by side, a slow approach) and flip each animal to face its direction of travel. With reduced motion the animations stop and each animal rests in its static slot, keeping its pose.
- Faces change with the mood, not only the posture. Each animal's head group holds hidden face parts (eyelids, a frown, a yawn, eye bags, a sweat drop, sleepy z's, an anger mark) that a pose turns on in CSS, and a pose can swap the default smile for the frown and turn the blush off. There are fourteen poses; `tired` is separate from `rest` (used by "need space"). `/preview-pets` is a public fixture that shows every mood on both animals.
- The scene falls back to a single animal while the partner has not joined.

### Application (Phase 5 — care boxes)
- `daily_checkins.space_until` (timestamptz, only for `need_space`) holds the end of someone's space as an instant, so it means the same moment for both people. `private.save_checkin(mood, note, space_until)` requires it for `need_space` (between one minute and 24 hours ahead) and clears it for every other mood.
- `checkin_cares` holds one answer per check-in per kind (`comfort` for sad, tired, stressed; `photo` for miss you; `space` for need space), written only through `private.send_care`, `reply_care`, `mark_care_seen`, and `mark_reply_seen`. `send_care` accepts only the other member of the couple, only for today's check-in, and only of the kind that matches the current mood. There is at most one reply per message and no thread.
- Delivery is a column, not a job. `deliver_at` is `now()` for comfort and photo messages and the end of the space window for a space message. The select policy lets the sender read their own rows and the recipient read only rows whose `deliver_at` has passed, so a message waiting for the end of someone's space does not exist for them, in a query or in a realtime event. Changing the mood or the end time moves a waiting message in `save_checkin`, and leaving `need_space` delivers it at once. The client sets one timer for the viewer's own `space_until` and reloads the page then, because nothing announces a message that was hidden.
- Photos reuse the private `universe-media` bucket at `<couple>/care/<check-in>/{full,thumb}.<ext>`. `can_write_media` allows only the other member, once, for a miss-you check-in of today; `can_read_media` allows the two members once the message is delivered. The camera is the browser's `getUserMedia`, started only when the person taps "Open camera", with "choose a photo" as the fallback; the photo goes through the same `preparePhoto` resize as every other photo.
- `CareBox` (`src/components/care-box.tsx`) shows one non-modal card at a time: a message that arrived, then a reply that came back, then an invitation to answer the partner's check-in. "Later" hides an invitation for the rest of the session in `sessionStorage`; it returns on the next open until it is answered or the mood changes. `/preview-world?box=comfort|photo|space|reply` and `?them=<mood>` show each box without signing in.

### Application (garden pets)
- `GardenPets` is a decorative layer over `HomeScene`. `features/pets/garden.ts`
  picks one mode per 20-minute window of the viewer's wall clock (`chase`,
  `lounge`, or `nap`; always `nap` at night), so the pets never switch mid-visit
  more than once per window. Chase is a CSS loop of the front lawn with the cat
  trailing the poodle; reduced motion shows the sitting pose instead. The layer
  never receives pointer input or changes the duck and frog, garden controls,
  or persisted state.

### Application (Phase 6 — personal time and quick mood)
- The yard uses the viewer's personal time zone with the shared zone as fallback. A client clock updates at minute boundaries and when the page becomes visible; server-rendered HTML starts from a serialized minute. Mood tints blend with the four time-of-day palettes without changing the shared calendar or the yard geometry. `/preview-world?time=18:00` pins the viewer's scene for QA.
- `profiles.personal_timezone` is a nullable personal preference. Settings suggests the browser zone, saves only on confirmation, and falls back to the couple zone for members without a preference. The shared calendar and check-in date continue using `couple_settings.timezone`.
- The viewer's animal and the pond open a quick mood picker; the Pond dock still opens the full form. Quick save updates only mood and space fields through a user-scoped RPC, preserving the existing check-in ID, notes, and photo. Need space uses the full form to collect the end time.

### Application (Phase 7 — animal companion activities)
- `features/pets/activity.ts` derives one shared yard activity from the viewer's period, a 15-minute clock bucket, and unopened incoming capsules. An already available capsule takes priority over an unlock in the next 24 hours. No activity is persisted or depends on how long someone has been away.
- `HomeScene` keeps important mood reactions and celebrations ahead of ambient activities. Duck and frog share a spot but keep their own pose and activity caption; SVG props remain visible with reduced motion. The existing mood picker stays attached to the viewer's animal.
- For QA, `/preview-world?time=13:00&me=tired` shows a dozing reader; `ready=1` and `soon=1` exercise mailbox priority.

### Application (Little Home music)
- The yard HUD offers one background music toggle. The browser shuffles each round without an immediate repeat and plays at 15% volume, falling back to a Web Audio gain on browsers that do not honor `HTMLMediaElement.volume`. If autoplay is blocked, the toggle starts playback on a user gesture.
- In development, the server lists regular audio files in the untracked `music/` directory and streams the exact bytes with HTTP range support.
- In production, a dedicated private Blob store holds the original FLAC files. The server lists their opaque IDs only for the configured couple. `/api/music/[id]` independently verifies the current authenticated membership and responds with an uncached redirect to an expiring read-only link. Audio bytes flow directly from the store.
- If there is no configured library, files selected by the listener stay on their device. The player releases object URLs when replaced or unmounted and does not sync playback between partners.

### Planned — The Little Duck (not implemented)
Source: `docs/product/little-duck-prd.md` and `docs/backlog/`. Items here are the intended shape. Each becomes a decision record only when its story ships.
- Time: the couple timezone keeps deciding shared dates (anniversaries, day counts, check-in day). A per-member IANA timezone decides time of day in the scene and when a dated letter arrives.
- Growth stage will be derived from days since the second member joined and apply to both animals. Only "stage-up seen" will be stored per member. No input measures absence (product guardrail G1).
- New cosmic object types: `GARDEN_PLANT` (one per memory, alongside its star), `LETTER_KEEPSAKE`, and `PROMISE_STAR`. The one-star-per-memory index becomes one object per memory per type.
- Letters follow the capsule split: a `letters` row visible to both members and a `letter_contents` row that RLS hides from the recipient until `deliver_at`. Delivery is computed on read by a refresh function, like quests and milestones.
- Silent touches are rows in their own table, not cosmic objects, because they fade once seen.
- Presence uses a Supabase Realtime Presence channel per couple and writes nothing to the database.
- Voice notes need audio MIME types in the `universe-media` bucket. Web push needs a service worker, a scheduled sender, and a server-only VAPID key in Vercel environment variables. That key would be the app's first server-held secret.

## Core modules
- `scripts/run-skills.sh`: reads `skills/enabled.txt`, executes each skill script, and aggregates failures into a single exit code.
- `skills/*/*.sh`: small, composable validation units for requirements presence, architecture quality, and DoD completeness.

### Application (Phase 0)
- `src/app/`: Next.js routes and layouts. Initial routes will cover sign-in/sign-up, couple creation, invitation acceptance, and an empty `/universe` state.
- `src/lib/supabase/`: server and browser Supabase client factories. Server code reads the authenticated user from the verified session; client code has no privileged database credentials.
- `src/features/couple/`: validation and application logic for couple settings, membership, and invitations. Database constraints/functions remain authoritative when two requests race.
- `supabase/migrations/`: versioned schema, indexes, RLS policies, and transactional invitation functions. Migrations are the reproducible source of truth for database setup.
- `scripts/test-db-pglite.mjs`: an in-memory migration and authorization check runnable on Windows without a container. CI also runs the PostgreSQL 17 integration suite in `scripts/test-db.sh` to test independent concurrent transactions.

### Application (Phase 1)
- `src/components/home-scene.tsx` / `duck.tsx`: the SVG yard with zone hotspots, memory flowers, plans-board notes, weather, and the duck.
- `src/components/universe-view.tsx`: full-viewport home shell with zone dock, zone drawers, relationship age chip, empty state, and memory/capsule detail dialogs.
- `src/components/world-zones.tsx`: the dock and drawer chrome for Pond, Garden, Plans, Home, and Mailbox.
- `src/features/memory/`: server actions and validation for creating, updating, and deleting memories through the private database functions.
- `src/features/couple/age.ts`: timezone-correct relationship age and anniversary countdown.
- `supabase/tests/phase1.sql`: PostgreSQL 17 checks for memory ownership, cross-couple privacy, and star consistency, running in CI after the Phase 0 suite.

### Data and security decisions
- Supabase Auth owns email/password credentials and sessions. Next.js receives the session through cookies using the supported SSR integration; private routes revalidate the user on the server.
- The default Supabase confirmation email verifies the address before redirecting to the app. SSR PKCE session exchange succeeds only when the callback has the verifier cookie from sign-up; a callback in another browser offers password sign-in after confirmation. A custom `token_hash` link can support cross-browser session creation when editable email templates become available.
- `couples` owns the name and relationship start date. `couple_members` links authenticated users to couples. A database uniqueness constraint permits at most one active couple per user; a transaction with a locked couple row enforces the two-active-member maximum.
- `universes` has one row per couple from creation, even with no cosmic objects. Phase 0 renders this as an empty state; later phases add `relationship_events` and `cosmic_objects`.
- `couple_settings` stores the IANA timezone and optional next-meeting date. Relationship start date is a calendar date in that timezone; event timestamps are stored as UTC instants and converted for display.
- `profiles` stores user-facing display name and optional avatar reference. Every couple-scoped table carries `couple_id` or joins to a table that does, and RLS checks active membership for reads and permitted writes.
- `couple_invitations` stores a hash of a cryptographically random, single-use token, couple ID, creator, expiration, and redemption/revocation timestamps. A server-side redemption path checks the hash and expiry and adds the member atomically. Raw tokens appear only in the invitation link and are never logged.
- Couple and profile settings exposed in one form are saved by one database function, so a failed update rolls back every field in that submission.
- Media storage is deferred until Phase 1. The proposed image store is Cloudflare R2 as stated in `SPEC.md`; no bucket or public image access is required for Phase 0. A later architecture decision will record the final upload and access pattern before implementing photos.
- Vercel is the intended Next.js deployment target. Supabase remains the authentication and primary data provider. This does not require Vercel-specific storage or auth products.
- Memories, relationship events, and cosmic objects are couple-scoped with RLS select policies for active members. Authenticated clients hold no INSERT, UPDATE, or DELETE grants on them: every write goes through private security-definer functions that re-check membership and authorship inside the transaction.
- `cosmic_objects.memory_id` is the Phase 1 star-to-memory reference, and a partial unique index enforces exactly one star per memory. Deleting a memory removes its star through the cascade and its relationship event in the same function call.
- Data API exposure needs no dashboard step: tables created by migrations in the `public` schema are served by the Data API, verified on 2026-10-12 through the 42501-versus-PGRST205 response contrast against the live project (see `docs/deployment.md`).

## Decision records
- 2026-12-03: Set the single Vercel Node.js Function region to Singapore (`sin1`) in `vercel.json`, next to the existing Supabase project. The Vercel CDN still serves static assets independently of this setting. Vietnam and South Korea share one backend; authenticated HTML/RSC, sessions, and private media remain outside shared caches. Compare authenticated latency from both countries before rollout and use the deployment runbook to isolate app bottlenecks before considering a second provider or database region.
- 2026-07-13: Enforce stage-aware quality gates. `pre-push`/`pr-check` now require at least one non-template requirement and no unchecked DoD items in real requirement docs.
- 2026-10-08: Use a root-level Next.js App Router application with TypeScript for Our Universe. Its first implementation follows `docs/requirements/phase-0-foundation.md`; the repo's POSIX harness remains the validation entrypoint.
- 2026-10-08: Use Supabase Auth and PostgreSQL with RLS for Phase 0. Membership, invite capacity, and cross-couple access must be enforced in the database, including concurrent requests.
- 2026-10-08: Defer React Three Fiber, realtime, and Cloudflare R2 integration until the Phase 1 requirements that need them. The empty universe is represented by a persistent universe record from couple creation.
- 2026-10-08: Keep invitation tokens in URL fragments while opening the join page and in tab session storage during sign-in. The database stores only a SHA-256 digest, and redemption locks both the invitation and couple rows before adding a member.
- 2026-10-09: Keep the Supabase Free plan's default confirmation email and distinguish a failed cross-browser PKCE sign-in from an expired link. Template editing requires custom SMTP or a paid plan, so automatic cross-browser sign-in is deferred until an editable `token_hash` template is available.
- 2026-10-12: Render the Phase 1 universe with a dependency-free 2D-canvas component using a 3D projection instead of React Three Fiber. This keeps the first renderer light enough for supported mobile browsers as the Phase 1 requirement demands; React Three Fiber remains the planned path when Phase 3 adds planets, moons, and constellations.
- 2026-10-12: Derive star positions deterministically from a SHA-256 digest of the memory id at creation and store them on the cosmic object. Updates may change a star's type, scale, and brightness but never its position, so stars stay consistent between sessions.
- 2026-10-12: Map memory importance to the first Universe Engine rule: importance >= 8 becomes a `BRIGHT_STAR` with brightness 0.85 and a larger scale; otherwise a `STAR` with brightness 0.55.
- 2026-10-12: Keep memory creation, update, and deletion in private schema functions so the memory, its relationship event, and its star stay consistent in one transaction; direct table writes stay revoked from authenticated clients.
- 2026-10-13: Enrich the Phase 1 sky on the existing canvas projector — painted nebula, a depth-split ring, and category hues — instead of adopting React Three Fiber now. The projector, hit testing, and reduced-motion behavior stay shared so later cosmic objects can be new draw passes. React Three Fiber remains the path when moons, trip planets, or constellation geometry need real meshes.
- 2026-10-13: Each memory star is drawn as a chosen icon, stored on `memories.icon`. Omitting the icon uses the category default. The allow-list lives in the database check and in `private.resolve_memory_icon`, so a client cannot invent a glyph.
- 2026-10-13: Daily check-ins are couple-scoped rows with the calendar day decided in the database. Emotional weather reads both of today's moods. Realtime is a refresh signal, not a second source of truth.
- 2026-10-14: A Same Moment stores its window and blind flag on the invitation, and its photo and caption on a submission row. Blind mode is a storage and row-security rule, not a hidden field in the client. Two twin stars are created only when both submissions exist.
- 2026-10-14: The central figure is a flat rubber-duck SVG sitting on the canvas center, not a 3D mesh. Both of today's moods choose its pose. A new star makes it hop; a check-in lifts a heart. Reduced motion keeps it still. React Three Fiber stays deferred.
- 2026-10-14: One storybook style covers the whole app (`docs/requirements/universe-visual-refresh.md`): a flat night sky with clouds and a moon on the canvas, each memory drawn as its own chosen icon as an outlined sticker in its category color from `src/features/memory/palette.ts`, chunky outlined buttons, and Fredoka/Nunito loaded through `next/font`. Visuals are drawn in code rather than generated images so they stay crisp, themeable by mood, and free of extra assets. The scene uses two canvases around the duck: objects farther than the duck draw on the back canvas, nearer ones and labels on a pointer-transparent front canvas, so stars pass both behind and in front of it.
- 2026-10-14: Treat `main` as the sole integration and release branch. Every phase and repository change starts on a dedicated branch and reaches `main` through a pull request after local validation and required CI pass; direct feature commits and local feature merges into `main` are not part of the delivery flow.
- 2026-10-14: Store Phase 1 photos and capsule images in private Supabase Storage instead of Cloudflare R2. One bucket keeps media authorization in PostgreSQL RLS beside the couple data. The browser resizes uploads and sends only the optimized image and thumbnail; hidden capsule content stays in `capsule_contents`, not in the visible capsule row.
- 2026-10-15: Phase 3 moons and day milestones stay on the canvas projector. A `milestones` table owns anniversary and day keys; moons are cosmic objects keyed by `milestone_id`. React Three Fiber remains deferred.
- 2026-10-15: Couple quests use a fixed catalog in PostgreSQL and TypeScript, one open quest per couple, and a single `QUEST_REWARD` object type with `reward_kind` metadata so the canvas can vary shape without new object-type churn.
- 2026-10-15: Significant trips become `PLANET` objects keyed by `trip_id`. Trip photos in this slice are the linked memories' photos rather than a separate upload path, keeping Storage rules unchanged.
- 2026-10-15: Constellations are membership overlays on existing stars, not new cosmic objects. Lines are an extra canvas pass; React Three Fiber stays deferred.
- 2026-10-18: Memory gravity is a derived score on the existing star. It changes draw size and opacity and leaves the memory row and stored orbit untouched.
- 2026-10-18: Cosmic events are one sky per milestone. The flourish draws on the existing canvas only on the event date, so a refresh cannot schedule the same anniversary twice.
- 2026-10-18: A future dream is a `DISTANT_OBJECT` until the couple marks it completed. Completion writes a real memory star and removes the distant object, so the hope does not stay in the sky beside the memory.
- 2026-11-25: Product direction moves to Our Universe: The Little Duck (`docs/product/little-duck-prd.md`). New work is planned as stories in `docs/backlog/`, outside `docs/requirements/`, because the push gate rejects unchecked items there. A story is copied into `docs/requirements/` when its branch starts.
- 2026-11-25: The living world (LD-0.1, LD-0.4) is a full-viewport island SVG between the sky canvases, with a zone dock and drawer instead of the side column. Default duck ornaments stay removed. React Three Fiber remains deferred.
- 2026-12-02: Superseding the space theme: the product is "Our Little Home", a flat daytime house-and-garden yard in SVG with a light, warm palette. The canvas projector, island, and starry auth image are removed, and React Three Fiber is no longer planned. Stored star positions stay in the schema but are not drawn. Earlier decisions about canvas passes describe history only.
- 2026-12-02: Care boxes answer a check-in with a message, a photo, or a message that waits for the end of someone's space. Scheduled delivery is a `deliver_at` column read through row security, not a job or a timer on the server, so nothing runs in the background and a message cannot leak early. The space window is stored on the check-in as an instant. The invitation to answer is skippable and returns on the next open, to keep with guardrails G4 and G6.
- 2026-12-02: Each person is their own animal instead of one shared duck. The animal is a profile column rather than a new table, the five new moods extend the existing check-in rather than a new feature, and the pair reaction is a pure function plus CSS-only choreography rather than a script-driven animation loop, so it stays testable, cheap, and reduced-motion friendly. The chase is a loop that always ends side by side, to keep with guardrails G1, G3, and G4.
