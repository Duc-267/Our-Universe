# Little Home — Music player

## Goal
Listen to the original audio files in the local `music/` collection inside Little Home.

## Definition of Done
- [x] Little Home and its preview offer a music player with a playlist, play/pause, seeking, and previous/next controls. Playback starts only after a user action and advances to the next track without wrapping at the end.
- [x] The local development app discovers supported tracks in the repository's `music/` directory, preserving readable Vietnamese titles and track ordering. The original files stay untouched and untracked.
- [x] A deployed app can play files selected from the device, without uploading them. The development library endpoint is disabled in production.
- [x] Handle an empty library, unreadable/unsupported audio, and browser playback errors. Keep the player usable at phone widths.

## Constraints
Play original files without converting them. Start audio only with a user gesture.

## Out of scope
Hosting copies of the music, synchronizing partners' playback, or storing playlists in the database.
