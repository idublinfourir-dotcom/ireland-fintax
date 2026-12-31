import { test } from "node:test";
import assert from "node:assert/strict";
import { nextIndex } from "./roving-keys.ts";

test("nextIndex: arrows move one step and wrap round", () => {
  assert.equal(nextIndex("ArrowRight", 0, 3, false), 1);
  assert.equal(nextIndex("ArrowDown", 2, 3, false), 0);
  assert.equal(nextIndex("ArrowLeft", 0, 3, false), 2);
  assert.equal(nextIndex("ArrowUp", 1, 3, false), 0);
});

test("nextIndex: left and right swap on a right to left page, up and down do not", () => {
  assert.equal(nextIndex("ArrowLeft", 0, 3, true), 1);
  assert.equal(nextIndex("ArrowRight", 0, 3, true), 2);
  assert.equal(nextIndex("ArrowDown", 0, 3, true), 1);
});

test("nextIndex: Home and End jump, any other key is left alone", () => {
  assert.equal(nextIndex("Home", 2, 3, false), 0);
  assert.equal(nextIndex("End", 0, 3, false), 2);
  for (const key of ["Tab", "Enter", " ", "a"]) assert.equal(nextIndex(key, 0, 3, false), null);
});
