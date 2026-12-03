import assert from "node:assert/strict";
import { test } from "node:test";
import { effectiveYardZone, previewClock, wallClock, yardPeriod } from "../src/features/couple/daylight.ts";

test("the four scenes switch at 05:00, 11:00, 17:00, and 19:00", () => {
  const expected = ["night", "night", "morning", "morning", "afternoon", "afternoon", "sunset", "sunset", "night", "night"];
  assert.deepEqual([0, 4, 5, 10, 11, 16, 17, 18, 19, 23].map(yardPeriod), expected);
});

test("the same instant can be sunset in Vietnam and night in South Korea", () => {
  const instant = Date.parse("2026-12-03T11:15:00Z");
  assert.equal(wallClock(instant, "Asia/Ho_Chi_Minh"), "18:15");
  assert.equal(wallClock(instant, "Asia/Seoul"), "20:15");
  assert.equal(wallClock(instant, "America/New_York"), "06:15");
  assert.equal(wallClock(Date.parse("2026-07-03T11:15:00Z"), "America/New_York"), "07:15");
});

test("missing and unsupported personal zones use the shared zone", () => {
  assert.equal(effectiveYardZone(null, "Asia/Seoul"), "Asia/Seoul");
  assert.equal(effectiveYardZone("Invalid/Zone", "Asia/Seoul"), "Asia/Seoul");
  assert.equal(effectiveYardZone("Asia/Tokyo", "Asia/Seoul"), "Asia/Tokyo");
});

test("the preview accepts only a valid 24-hour wall time", () => {
  assert.equal(previewClock("00:00"), "00:00");
  assert.equal(previewClock("23:59"), "23:59");
  assert.equal(previewClock("24:00"), undefined);
  assert.equal(previewClock("08:60"), undefined);
});
