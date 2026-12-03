# Phase 7: Small activities for animal companions (LD-1.1)

## Goal
Each person's duck or frog has a small activity in the yard. The viewer's
local period, the 15-minute clock window, and existing mailbox state select
it deterministically. Both animals share the spot, but mood changes how
each one goes about the activity.

## Definition of Done
- [x] Morning alternates watering and pond play; afternoon includes reading
  and pond play; sunset includes reading and sitting by the window; night
  includes sleeping, watching fireflies, and watching the moon.
- [x] An unopened available incoming capsule takes priority as reading by
  the mailbox. An incoming capsule due within 24 hours uses window sitting
  based on its existing scheduled unlock timestamp.
- [x] SVG props and readable activity captions work for duck, frog, and a
  solo viewer. A tired reader dozes; a happy or excited gardener bobs.
- [x] Active mood-driven pair reactions and celebrations take priority where
  applicable. The viewer's animal still opens the quick mood picker.
- [x] Reduced motion keeps the props and pose without idle activity animation.
- [x] Fixed preview time makes activity reproducible; rule priority, time
  windows, and mood behavior have automated tests.

## Constraints
No persistence, migrations, or changes to the shared calendar.

## Out of scope
Feeding mechanics, new messages, and direct pet interactions (LD-1.3).
