# Feature: Phase 5 — Care boxes

## Goal

When one partner checks in as sad, tired, stressed, missing the other, or needing space, the other partner is offered a gentle way to answer: a short comforting message, a moment photo, or a message that waits until the space is over. Nothing here is an obligation, and nothing becomes a chat.

## Definition of Done

- [x] **Comfort:** when one member checks in today as sad, tired, or stressed, the other member's screen shows a box that says so and asks for a comforting message (1–280 characters). Sending it is optional. The box has a "Later" button; skipping hides it for the rest of the session, and it appears again the next time the app opens, until a message is sent or the mood changes.
- [x] **Reply:** the member who checked in sees the comforting message in a box when they next have the app open (live when it is open) and can send one short reply (1–280 characters) or just close the box. There is exactly one reply per message and no conversation thread. The sender sees that reply once in a box and can close it.
- [x] **Miss you:** when one member checks in as "miss you", the other member's screen shows a box asking for a moment photo taken with the camera. The box opens the camera, shows a preview, lets them retake, and sends the photo with an optional caption (up to 280 characters). If the camera is unavailable or blocked, the box offers choosing a photo from the device instead. Sending is optional and "Later" works as above. The photo reaches the person who checked in as a box they can close, with the same one-reply option.
- [x] **Need space:** choosing "need space" in the check-in form shows an end time field, required, defaulting to two hours from now and limited to the next 24 hours. The time is stored as an instant, so it means the same moment for both people. Saving without a valid end time is rejected by the database.
- [x] While the space window is open, the other member's screen shows a box that says the partner needs space until that time, with a field to leave a message (1–280 characters). The message is hidden from the person who asked for space until the window ends, and the database enforces that, not the interface: they cannot read the row, and no realtime event or storage object reveals it, before then. When the window ends the message appears as a box on their screen, live if the app is open or at the next open otherwise. Changing the mood or the end time moves a waiting message accordingly: leaving "need space" delivers it at once.
- [x] Each check-in gets at most one care message of each kind. Only the other member of the couple can send it, only for today's check-in, and only of the kind that matches the current mood. A member of another couple can neither read nor send anything. A member can read only the messages they sent and the ones sent to them that are already delivered.
- [x] Photos use the existing private `universe-media` bucket under `<couple>/care/<check-in>/`, readable by the two members once sent and writable only by the other member before a photo has been sent for that check-in. Photos are resized in the browser like the other photos.
- [x] Reduced motion stops the box entrance animation. Every box works with the keyboard: Escape does the same as "Later" or "Close", and the camera has a text alternative (choose a photo). Focus moves to the box heading only when nothing else has focus, so a box that arrives while someone is typing does not take their cursor; the box is announced politely instead.
- [x] No box scolds, counts, or compares. Skipped boxes leave no trace, and no wording says someone owes a reply (G3, G4). Nothing requires both people online at once (G6).
- [x] `docs/architecture.md` records the table, the delivery rule, and the media path. PRD and backlog match what shipped.
- [x] Lint, typecheck, `npm run test:db:local`, `scripts/test-db.sh`, and the production build pass; CI passes on the pull request into `main`.

## Acceptance scenarios

1. **Comfort:** Minh checks in as sad. Ji-woo sees "Minh is feeling sad" with a text field, writes "I'm here, call me when you wake up", and sends. Minh sees her message, replies "Thank you", and closes it. Ji-woo sees the reply once.
2. **Later:** Ji-woo taps "Later". The box goes away. She reloads the app and it is back, because nothing was sent and the mood has not changed.
3. **Miss you:** Minh checks in as "miss you". Ji-woo's box opens her camera, she takes a picture of her coffee, and sends it with the caption "Wish you were here". Minh sees the photo and caption.
4. **No camera:** Ji-woo denies camera access. The box offers "Choose a photo" and she sends one from her device.
5. **Space:** Minh checks in as "need space", sets the end time to 21:30. Ji-woo sees "Minh needs space until 21:30", writes a message, and sends it. Minh's screen shows nothing before 21:30. At 21:30, with the app open, the message appears; if the app was closed, it appears when he next opens it.
6. **Cancel space:** Minh changes his mood to calm at 20:00. Ji-woo's waiting message reaches him at once.
7. **Privacy:** Before 21:30, a direct query by Minh for care messages returns nothing, and so does a query by a member of another couple.

## Constraints

- Product guardrails G1–G8 in `docs/product/little-duck-prd.md`: nothing obligatory, no streaks, no blame, no scoring (G1–G4), nothing needs both people online (G6), reduced motion with keyboard and text alternatives (G7), and private content hidden by row security and storage policy, not only by the interface (G8).
- Database: one new table `checkin_cares` with row level security, writes only through `private` functions, and one new column `daily_checkins.space_until`. Register new SQL in `scripts/test-db-pglite.mjs` and `scripts/test-db.sh`. Do not change the shape of any existing table except `daily_checkins`.
- Photos use the existing bucket, path helpers, and browser resizing; no new dependency. The camera uses the browser `getUserMedia` API.
- Follow `AGENTS.md`: requirement first, architecture note, and a pull request into `main` with green CI. This work ships in PR #24 at the owner's request.

## Out of scope

- Push notifications and email, voice notes, video, and more than one reply per message.
- Care boxes for any mood other than sad, tired, stressed, miss you, and need space.
- Seeing whether the other person has read a message beyond the reply itself (PRD Q4: no read receipts for touches).
- Letting the person who asked for space set a message of their own for the other person.
