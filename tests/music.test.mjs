import assert from "node:assert/strict";
import test from "node:test";
import { audioType, playlistFiles } from "../src/features/music/library.ts";
import { canAccessHostedMusic } from "../src/features/music/hosted-library.ts";
import { byteRange } from "../src/features/music/range.ts";
import { shuffleTracks } from "../src/features/music/shuffle.ts";

test("hosted music requires storage configuration and the exact configured home", (t) => {
  const keys = ["MUSIC_COUPLE_ID", "BLOB_STORE_ID", "BLOB_READ_WRITE_TOKEN"];
  const before = keys.map((key) => process.env[key]);
  t.after(() => keys.forEach((key, index) => {
    if (before[index] === undefined) delete process.env[key];
    else process.env[key] = before[index];
  }));
  delete process.env.MUSIC_COUPLE_ID;
  delete process.env.BLOB_STORE_ID;
  delete process.env.BLOB_READ_WRITE_TOKEN;
  assert.equal(canAccessHostedMusic("home"), false);
  process.env.MUSIC_COUPLE_ID = "home";
  assert.equal(canAccessHostedMusic("home"), false);
  process.env.BLOB_STORE_ID = "store_test";
  assert.equal(canAccessHostedMusic(null), false);
  assert.equal(canAccessHostedMusic("other-home"), false);
  assert.equal(canAccessHostedMusic("home"), true);
});

test("keeps the original tracks and copies, and filters out unsupported files", () => {
  const files = [
    { name: "11 - Quốc Thiên - Phố Mùa Đông.flac", size: 2 },
    { name: "02 - Quốc Thiên - LK_ Vội Vàng (1).flac", size: 4 },
    { name: "02 - Quốc Thiên - LK_ Vội Vàng.flac", size: 4 },
    { name: "01 - empty.flac", size: 0 },
    { name: "cover.jpg", size: 1 },
  ];
  const tracks = playlistFiles(files);
  assert.equal(tracks.length, 3);
  assert.equal(tracks[2], files[0]);
  assert.ok(tracks.includes(files[1]) && tracks.includes(files[2]));
  assert.equal(audioType("Nhạc.FLAC"), "audio/flac");
  assert.equal(audioType("cover.constructor"), "");
  assert.equal(audioType("flac"), "");
});

test("shuffles every track exactly once and avoids repeating the last track", () => {
  const first = shuffleTracks(5, -1, () => 0);
  assert.deepEqual(first, [1, 2, 3, 4, 0]);
  // This RNG produces the unshuffled order; the round boundary must still change it.
  const next = shuffleTracks(5, first.at(-1), () => 0.99);
  assert.notEqual(next[0], first.at(-1));
  assert.deepEqual(next.toSorted(), [0, 1, 2, 3, 4]);
  assert.deepEqual(shuffleTracks(1, 0), [0]);
  assert.deepEqual(shuffleTracks(0), []);
});

test("supports open-ended, suffix and clipped ranges for seeking", () => {
  assert.deepEqual(byteRange("bytes=0-3", 100), { start: 0, end: 3 });
  assert.deepEqual(byteRange("bytes=50-", 100), { start: 50, end: 99 });
  assert.deepEqual(byteRange("bytes=-12", 100), { start: 88, end: 99 });
  assert.deepEqual(byteRange("bytes=-1000", 100), { start: 0, end: 99 });
  assert.deepEqual(byteRange("bytes=99-1000", 100), { start: 99, end: 99 });
  for (const header of ["bytes=-0", "bytes=-", "bytes=100-", "bytes=9-3", "bytes=1-2,9-10", "bytes=99999999999999999999-"]) {
    assert.equal(byteRange(header, 100), null, header);
  }
});
