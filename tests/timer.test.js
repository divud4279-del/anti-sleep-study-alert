import test from "node:test";
import assert from "node:assert/strict";
import { formatTime, getProgress, clampSeconds } from "../src/timer.js";

test("formatTime formats minutes and seconds", () => {
  assert.equal(formatTime(0), "00:00");
  assert.equal(formatTime(65), "01:05");
  assert.equal(formatTime(3600), "60:00");
});

test("formatTime safely handles negative and invalid input", () => {
  assert.equal(formatTime(-3), "00:00");
  assert.equal(formatTime("not a number"), "00:00");
});

test("getProgress stays between zero and one hundred", () => {
  assert.equal(getProgress(0, 100), 0);
  assert.equal(getProgress(25, 100), 25);
  assert.equal(getProgress(150, 100), 100);
  assert.equal(getProgress(10, 0), 0);
});

test("clampSeconds returns non-negative whole seconds", () => {
  assert.equal(clampSeconds(8.9), 8);
  assert.equal(clampSeconds(-8), 0);
  assert.equal(clampSeconds("bad", 12), 12);
});
