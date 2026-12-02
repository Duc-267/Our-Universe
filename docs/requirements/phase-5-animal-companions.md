# Feature: Phase 5 — Animal companions

## Goal

Replace the single shared duck with one animal per person, so each partner is a character on the pond with their own mood, and the two animals react to each other: swimming together when both are happy, staying close when one is down, and following a cross partner with a flower. This revises LD-1 ("one shared duck") in `docs/backlog/ld-1-duck-life.md`.

## Definition of Done

- [x] Each member has an animal, `duck` or `frog`, stored on their profile. Until chosen, the creator is a duck and the partner is a frog. A member can change only their own animal. The partner can read it. A member of another couple cannot.
- [x] A member picks their animal on the couple settings page, in the Home drawer, and when creating the home. Both members may pick the same animal. The choice shows right away, without a page reload.
- [x] Both animals live on the pond together. Each shows its owner's mood today, except while it is reacting to the other animal. A member who has not checked in is a curious, unhurried idle animal (no negative state, G1).
- [x] The frog has every expression the duck has: look, bounce, glide, droop, fidget, rest, and lean, plus the new ones below, with blinking, brows, tears, and closed eyes. Same names, same triggers.
- [x] Check-in adds five moods: angry, sulky, playful, cozy, and thankful, with labels and emoji in the check-in picker. The database check constraint and `private.save_checkin` accept exactly the thirteen moods and still reject anything else. Existing check-ins keep working.
- [x] The face changes with the mood, not only the posture. Angry shows slanted lids, a frown, a flushed face, steam, and a 💢 mark; sulky shows half-closed lids and a frown; tired shows heavy lids, eye bags, a frown or a slow yawn, and floating z's; sad shows drooping lids, a frown, and a tear; stressed shows a frown and a sweat drop. The blush is off for all of these, and calm or happy faces keep the smile. "Tired" has its own pose; "need space" keeps the closed-eyes rest pose. A fixture page, `/preview-pets`, shows every mood on both animals for visual checks.
- [x] Each new mood has its own pose for both animals: angry (red face, steam, puffed cheeks), sulky (turned away, puffed cheeks), playful (hop and splash), cozy (leaning in with eyes closed), thankful (a bow while holding a flower).
- [x] The two animals react to the pair of moods, chosen by one pure function in `src/features/pets/scene.ts`, first match wins: (1) one is angry or sulky → the other follows with a flower; (2) one needs space → the other keeps a visible distance and does not approach; (3) one is sad or stressed → the other sits close; (4) one is tired → the other sits close and quiet; (5) one is thankful → a bow and a flower for the other; (6) one is cozy or misses the other → they snuggle; (7) one is playful → they play; (8) both happy, excited, or calm → they swim a loop together; (9) otherwise they float side by side.
- [x] When one is angry the animals do a gentle chase: the angry one circles the pond puffed up and the other follows carrying a flower, then they stand side by side before the loop repeats. Nothing is punished and nothing counts who is angry (G1, G3, G4). The chase never ends with the pair apart.
- [x] The screen reader hears one short sentence about the pair, for example "Mochi and Bean are swimming together." No sentence blames a person or reports who is angry more.
- [x] Reduced motion stops all travel: each animal sits in its resting spot for the act, keeping its pose, and nothing loops.
- [x] Both animals fit and stay readable on the pond at 1280 px, 800 px, and a phone width (checked at 500 px), with the zone drawer open or closed, and the animals never cover each other's face in the resting spots.
- [x] The animal shows in the check-in panel next to each person's mood, and the settings member list shows each person's animal.
- [x] `docs/architecture.md` records the animal column, the pair-reaction function, and the check-in mood list. LD-1 in the backlog and the PRD match what shipped.
- [x] Lint, typecheck, `npm run test:db:local`, `scripts/test-db.sh`, and the production build pass; CI passes on the pull request into `main`.

## Acceptance scenarios

1. **Choose:** Ji-woo opens Home, picks the frog, and sees it on the pond at once. Minh opens the app and sees a frog next to his duck.
2. **Swim:** Both check in as happy. The duck and frog swim a slow loop around the pond together.
3. **Comfort:** Minh checks in as sad. The duck droops and the frog sits close beside it.
4. **Chase:** Ji-woo checks in as angry. The frog circles the pond puffed up with a red face while the duck follows with a flower, then they stand side by side.
5. **Space:** Minh checks in as "need space". The frog keeps a polite distance and does not approach.
6. **Not yet:** Ji-woo has not checked in. The frog looks around, curious, and nothing suggests she should.
7. **Reduced motion:** With reduced motion on, scenarios 2 to 5 show the same poses, with each animal in its resting spot.

## Constraints

- Product guardrails G1–G8 in `docs/product/little-duck-prd.md`. The pair reactions must stay affectionate: no negative state from absence, no ranking of moods, no blame (G1, G3, G4), and motion respects reduced motion with a text alternative (G7).
- Database: RLS stays the boundary. The animal is on `profiles`, which the existing "self and partner can read profile" policy already protects. Only the owner can update the column. No new table. Follow the migration and test conventions in `supabase/` and register new SQL in `scripts/test-db-pglite.mjs` and `scripts/test-db.sh`.
- No new runtime dependencies. Animals are inline SVG and CSS, as in `src/components/home-scene.tsx`.
- Follow `AGENTS.md`: requirement first, architecture note, and a pull request into `main` with green CI. This work ships in PR #24 at the owner's request.

## Out of scope

- Animals other than duck and frog (rabbit, cat, bear, fox), accessories, and custom colors.
- Per-animal names, growth stages, activities by time of day, and touches (LD-1.1 to LD-1.6, LD-4); they will apply to each person's animal later.
- Letting one member choose the other's animal.
- The animals reacting to each other in real time while both are online.
- Translating the interface; copy stays in English until LD-8.3.
