import assert from "node:assert/strict";
import { test } from "node:test";
import { en } from "./messages/en.ts";
import { toolkitMessages } from "./messages/toolkits.ts";
import { TOOLKIT_MENU_CATEGORIES, toolkitCategoryFrom } from "./toolkit-types.ts";

test("header menu labels and categories are in the same order", () => {
  assert.deepEqual(
    en.header.founderResources.map((r) => r.label),
    TOOLKIT_MENU_CATEGORIES.map((c) => toolkitMessages.en.browser.tabs[c]),
  );
});

test("only a known category is taken from the URL", () => {
  const known = ["memo", "vat-form"] as const;
  assert.equal(toolkitCategoryFrom("vat-form", known), "vat-form");
  for (const bad of [null, "", "nope", "<script>alert(1)</script>", "__proto__", "guide"])
    assert.equal(toolkitCategoryFrom(bad, known), "memo");
});
