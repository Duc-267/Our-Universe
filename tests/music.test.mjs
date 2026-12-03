import assert from "node:assert/strict";
import test from "node:test";
import { audioType, playlistFiles, trackTitle } from "../src/features/music/library.ts";
import { byteRange } from "../src/features/music/range.ts";

test("keeps the original tracks and copies in order, and displays Vietnamese names", () => {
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
  assert.equal(trackTitle(files[2].name), "Quốc Thiên - Liên khúc: Vội Vàng");
  assert.equal(audioType("Nhạc.FLAC"), "audio/flac");
  assert.equal(audioType("cover.constructor"), "");
  assert.equal(audioType("flac"), "");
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
