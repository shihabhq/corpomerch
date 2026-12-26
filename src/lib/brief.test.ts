import assert from "node:assert/strict";
import { test } from "node:test";

import { buildBriefMessage, cleanBrief } from "./brief.ts";
import { quantityOptions } from "./quantity.ts";

const line = {
  name: "Spiral Notebook",
  slug: "notebook-spiral",
  options: [
    { option: "Binding", value: "Wire-O" },
    { option: "Cover", value: "Matte" },
  ],
  optionQuery: "?binding=wire-o&cover=matte",
  quantity: 150,
  unit: "PC" as const,
  unitLabel: null,
};

test("the message has the agreed format", () => {
  const brief = cleanBrief({
    useCase: "welcome-kits",
    quantityBand: "100-499",
    company: " Example Ltd ",
    neededBy: "2027-01-12",
  });
  assert.equal(
    buildBriefMessage(brief, [line], "CM-7Q2K"),
    `Hello CorpoMerch, I need a quotation.

Company: Example Ltd
For: Employee welcome kits
Quantity: 100 to 499
Needed by: 12 Jan 2027

1. Spiral Notebook (Wire-O / Matte), 150 pcs
   https://www.corpomerch.com/products/notebook-spiral?binding=wire-o&cover=matte

Ref: #CM-7Q2K`
  );
});

test("empty parts and a missing quantity are left out", () => {
  const message = buildBriefMessage(
    cleanBrief({}),
    [{ ...line, options: [], optionQuery: "", quantity: 0 }],
    "CM-7Q2K"
  );
  assert.equal(
    message,
    "Hello CorpoMerch, I need a quotation.\n\n1. Spiral Notebook\n   https://www.corpomerch.com/products/notebook-spiral\n\nRef: #CM-7Q2K"
  );
});

test("unknown codes, bad dates and wrong types are dropped", () => {
  const brief = cleanBrief({
    useCase: "hack",
    neededBy: "2027-02-31",
    company: { a: 1 } as unknown as string,
    artwork: "not-ready",
    message: "x".repeat(5000),
  });
  assert.equal(brief.useCase, null);
  assert.equal(brief.neededBy, null);
  assert.equal(brief.company, null);
  assert.equal(brief.artworkReady, false);
  assert.equal(brief.message?.length, 2000);
  assert.equal(cleanBrief({}).artworkReady, null);
});

test("an item without a product page has a name and no link", () => {
  const message = buildBriefMessage(
    cleanBrief({}),
    [
      {
        ...line,
        name: "Danglers and stickers",
        slug: "",
        options: [],
        optionQuery: "",
        quantity: 0,
      },
    ],
    "CM-7Q2K"
  );
  assert.equal(
    message,
    "Hello CorpoMerch, I need a quotation.\n\n1. Danglers and stickers\n\nRef: #CM-7Q2K"
  );
});

test("quantity choices start at the price bands, never below the minimum", () => {
  const tiers = [{ minQty: 100 }, { minQty: 50 }, { minQty: 20 }];
  assert.deepEqual(quantityOptions(tiers, 50), [50, 100]);
  assert.deepEqual(quantityOptions(tiers, 1), [20, 50, 100]);
  assert.deepEqual(quantityOptions([], 100), [100, 250, 500]);
});
