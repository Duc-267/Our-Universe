# Little Home — Music player

## Goal
Listen to the original audio files in the local `music/` collection inside Little Home.

## Definition of Done
- [x] Background music lives in the root layout so it keeps playing across routes after the app opens. A fixed toggle can pause or resume it.
- [x] Quietly shuffle the library at 15% volume, without a playlist or overlay. Start on entry if the browser allows it; otherwise use the music toggle.
- [x] Keep playing shuffled tracks after each one ends. Each track plays once per shuffle, with no immediate repeat between rounds when the library contains more than one file.
- [x] The local development app discovers supported tracks in the repository's `music/` directory. The original files stay untouched and untracked.
- [x] On production, the configured home's authenticated members hear the original hosted FLACs without choosing files. Anonymous visitors and other homes cannot obtain audio links.
- [x] Store the original files privately, with no audio committed to Git. Serve audio through expiring read-only URLs and keep local development playback unchanged.
- [x] Handle an empty library, unreadable/unsupported audio, and browser playback errors. Keep the player usable at phone widths.

## Constraints
Play original files without converting them. Respect browser autoplay rules and provide a pause control.

## Out of scope
Public sharing, synchronized playback, storing playlists in the database, or a device-file picker once a hosted or local library exists.
