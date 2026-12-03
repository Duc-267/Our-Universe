import assert from "node:assert/strict";
import { test } from "node:test";
import { activityStyle, canShowPetActivity, choosePetActivity, describeActivity } from "../src/features/pets/activity.ts";

const quarter = 900_000;
const day = 86_400_000;
const now = Date.parse("2026-12-03T15:00:00Z");
const capsule = (offset, changes = {}) => ({
  unlockAt: new Date(now + offset).toISOString(),
  canOpen: false,
  isCreator: false,
  openedAt: null,
  ...changes,
});

test("activity stays stable inside a quarter hour and rotates by the viewer's period", () => {
  const choose = (period, time) => choosePetActivity(period, time, now, []);
  assert.equal(choose("morning", 0), "water");
  assert.equal(choose("morning", quarter - 1), "water");
  assert.equal(choose("morning", quarter), "pond");
  assert.equal(choose("afternoon", 0), "book");
  assert.equal(choose("sunset", 0), "window");
  assert.deepEqual([0, quarter, 2 * quarter, 3 * quarter].map((time) => choose("night", time)),
    ["sleep", "fireflies", "sleep", "fireflies"]);
});

test("incoming unopened capsules take priority; own, opened, and distant capsules do not", () => {
  const choose = (...capsules) => choosePetActivity("night", quarter, now, capsules);
  assert.equal(choose(capsule(day)), "window");
  assert.equal(choose(capsule(day + 1)), "fireflies");
  assert.equal(choose(capsule(day, { isCreator: true })), "fireflies");
  assert.equal(choose(capsule(-1, { canOpen: true, isCreator: true })), "fireflies");
  assert.equal(choose(capsule(-1, { canOpen: true, openedAt: new Date(now).toISOString() })), "fireflies");
  assert.equal(choose(capsule(day), capsule(-1, { canOpen: true })), "mail");
});

test("care reactions and celebrations take priority while moods still style idle activities", () => {
  assert.equal(canShowPetActivity("space", "need_space", false), false);
  assert.equal(canShowPetActivity("comfort", "sad", false), false);
  assert.equal(canShowPetActivity("comfort", "stressed", false), false);
  assert.equal(canShowPetActivity("comfort", "tired", false), true);
  assert.equal(canShowPetActivity("idle", null, true), false);
  assert.equal(canShowPetActivity("idle", "angry", false), false);
  assert.equal(canShowPetActivity("solo", "sad", false), false);
  assert.equal(canShowPetActivity("solo", null, false), true);
  assert.equal(activityStyle("water", "happy"), "bob");
  assert.equal(activityStyle("book", "tired"), "doze");
  assert.equal(activityStyle("water", "tired"), "none");
  assert.equal(describeActivity("Minh", "book", "tired"), "Minh is dozing off while reading a book.");
});
