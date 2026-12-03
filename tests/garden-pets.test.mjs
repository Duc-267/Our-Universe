import assert from "node:assert/strict";
import { test } from "node:test";
import { gardenPetMode } from "../src/features/pets/garden.ts";

test("the pets keep one activity for a whole 20-minute window", () => {
  assert.equal(gardenPetMode("afternoon", "13:00"), "lounge");
  assert.equal(gardenPetMode("afternoon", "13:19"), "lounge");
  assert.equal(gardenPetMode("afternoon", "13:20"), "nap");
  assert.equal(gardenPetMode("afternoon", "13:40"), "chase");
});

test("each part of the day has its own mix, and night is always a nap", () => {
  assert.deepEqual(["08:00", "08:20", "08:40"].map((time) => gardenPetMode("morning", time)), ["chase", "lounge", "chase"]);
  assert.deepEqual(["17:00", "17:20"].map((time) => gardenPetMode("sunset", time)), ["lounge", "chase"]);
  assert.deepEqual(["22:00", "22:20", "03:40"].map((time) => gardenPetMode("night", time)), ["nap", "nap", "nap"]);
});
