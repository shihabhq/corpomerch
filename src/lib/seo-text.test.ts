import assert from "node:assert/strict";
import { test } from "node:test";

import { fillPriceToken, splitBrand } from "./seo-text.ts";

test("{price} is filled, and unusable text falls back", () => {
  assert.equal(fillPriceToken("Mug from {price}", "৳200"), "Mug from ৳200");
  assert.equal(fillPriceToken("{price} to {PRICE}", "৳2"), "৳2 to ৳2");
  assert.equal(fillPriceToken("Mug from {price}", null), null);
  assert.equal(fillPriceToken("Gift box", null), "Gift box");
  assert.equal(fillPriceToken("  ", "৳2"), null);
  assert.equal(fillPriceToken(null, "৳2"), null);
});

test("the brand is never typed twice", () => {
  assert.deepEqual(splitBrand("RAZE bags | CorpoMerch", "CorpoMerch"), {
    title: "RAZE bags",
    hasBrand: false,
  });
  assert.deepEqual(splitBrand("About CorpoMerch, Dhaka", "CorpoMerch"), {
    title: "About CorpoMerch, Dhaka",
    hasBrand: true,
  });
  assert.deepEqual(splitBrand("Gift Box", "CorpoMerch"), {
    title: "Gift Box",
    hasBrand: false,
  });
});
