# Little Home — Music player

## Goal
Listen to the original audio files in the local `music/` collection inside Little Home.

## Definition of Done
- [x] Little Home and its preview quietly shuffle the library in the background at 15% volume, without a playlist or overlay. Start on entry if the browser allows it; otherwise show a small music toggle to start playback.
- [x] Keep playing shuffled tracks after each one ends. Each track plays once per shuffle, with no immediate repeat between rounds when the library contains more than one file.
- [x] The local development app discovers supported tracks in the repository's `music/` directory. The original files stay untouched and untracked.
- [x] A deployed app can play files selected from the device, without uploading them. The development library endpoint is disabled in production.
- [x] Handle an empty library, unreadable/unsupported audio, and browser playback errors. Keep the player usable at phone widths.

## Constraints
Play original files without converting them. Respect browser autoplay rules and provide a pause control.

## Out of scope
Hosting copies of the music, synchronizing partners' playback, or storing playlists in the database.
