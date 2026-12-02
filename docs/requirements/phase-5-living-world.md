# Feature: Phase 5 — Living world, "Our Little Home" (LD-0.1 + LD-0.4)

## Goal

Turn `/universe` from a canvas beside a column of panels into one simple, familiar place: a small house with a garden, a pond with the duck, a mailbox, and a plans board, by daylight. The space theme is dropped. Every existing feature is reached from the place it belongs to at home. Source stories: LD-0.1 and LD-0.4 in `docs/backlog/ld-0-world-foundation.md`.

## Definition of Done

- [x] `/universe` fills the viewport with the home yard. The page does not scroll on desktop or on a 390 px phone, and the header floats over the sky.
- [x] The yard shows a house with windows, a door, and chimney smoke, a plans board, a mailbox, a garden bed, a stone path, a tree, and a pond with the duck, over a daytime sky with sun, clouds, and hills. There is no 3D canvas and no camera control.
- [x] The app no longer uses space language or imagery. The brand reads "Our Little Home". Memories read as memories and flowers, constellations as albums, significant trips as pinned trips, moons as anniversaries, and cosmic events as celebrations. The auth page shows an illustrated home instead of the space photo.
- [x] The palette is light and warm (cream surfaces, dark brown ink), and every form, drawer, dialog, and panel stays readable on it.
- [x] Up to eleven recent memories grow as flowers in the garden. Each flower is a button that opens its memory, shows its title on hover or focus, and is highlighted while its memory is open. Bright memories grow larger flowers. A count shows memories that do not fit.
- [x] Pinned trips, open dreams, and an open quest appear as notes on the plans board. A ready capsule raises the mailbox flag.
- [x] Today's moods choose the sky color and the duck's pose. Rain shows falling rain. A celebration day drops confetti.
- [x] Pond, Garden, Plans, Home, and Mailbox on the yard are buttons. Each opens its zone drawer. Hover and keyboard focus show the zone name, and the yard marks the zone whose drawer is open.
- [x] A zone dock offers Pond, Garden, Plans, Home, and Mailbox plus a central "New memory" action. It shows a small dot on Pond when a Same Moment is open, on Plans when a quest is open, and on Mailbox when a capsule is ready to open. No dot asks the user to check in or come back.
- [x] Zone drawers replace the side column. Pond shows today's mood and Same Moment. Garden shows the new-memory action, the memory list, and albums. Plans shows quests, trips, dreams, milestones, and celebrations. Mailbox shows time capsules and the seal action. Home shows days together, the next anniversary, the partner invitation when it is still possible, and settings. Every Phase 1–3 action stays reachable within two steps.
- [x] On desktop the drawer opens on the right and the yard moves left so it stays visible. On a phone it is a bottom sheet and the yard sits above it. Escape and the close button close it, and focus returns to the control that opened it.
- [x] The empty home reads "Your little home begins here." with the invite action.
- [x] Reduced motion stops clouds, smoke, ripples, swaying flowers, rain, confetti, and duck motion. Every object stays reachable from a drawer list.
- [x] `docs/architecture.md` records the home yard and the decision to drop the space theme. The LD-0.1 and LD-0.4 stories and the backlog status table match what shipped.
- [x] Lint, typecheck, database checks, and the production build pass locally; CI passes on the pull request into `main`.

## Acceptance scenarios

1. **Arrive:** A signed-in member opens `/universe` and sees the house, garden, and pond with the duck by daylight, with no page scrollbar.
2. **Flower:** Clicking a flower in the garden opens that memory's detail.
3. **Zone:** Clicking the garden opens the Garden drawer listing memories. Choosing a memory opens its detail and highlights its flower.
4. **Mailbox:** With a ready capsule, the Mailbox dock button shows a dot, and the mailbox flag on the yard is raised.
5. **Phone:** At 390 px the dock sits at the bottom and a zone opens as a bottom sheet with the yard still visible above it.
6. **Keyboard:** Tab reaches the yard and the dock, Enter opens a zone, Escape closes it and returns focus to the button that opened it.

## Constraints

- No new runtime dependencies and no canvas. The yard is inline SVG and CSS.
- No schema change. Table names, object types, RPCs, routes, and query parameters stay the same; only display copy and visuals change.
- Product guardrails G1–G8 in `docs/product/little-duck-prd.md`, especially no nagging indicators (G4) and reduced motion with keyboard alternatives (G7).
- Follow `AGENTS.md`: dedicated branch from `main`, requirement first, architecture note, pull request into `main`, and green CI.

## Out of scope

- Renaming routes (`/universe`), tables, or storage buckets.
- Time of day (LD-0.3), per-member timezone (LD-0.2), duck activities and growth (LD-1), letters (LD-2), garden plants as their own objects (LD-3), the house interior (LD-5).
- Translating the interface; copy stays in English until LD-8.3.
