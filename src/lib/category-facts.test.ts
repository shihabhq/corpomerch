import assert from "node:assert/strict";
import { test } from "node:test";

import { describeOrdering } from "./category-facts.ts";

const item = (
  unit: "PC" | "SET" | "SQFT",
  effectiveMoq: number | null,
  leadTimeDaysMin: number | null = null,
  leadTimeDaysMax: number | null = null
) => ({
  unit,
  unitLabel: null,
  effectiveMoq,
  leadTimeDaysMin,
  leadTimeDaysMax,
});

test("one product states its own minimum and time", () => {
  assert.equal(
    describeOrdering([item("PC", 50, 7, 10)]),
    "Minimum orders start at 50 pcs. Production takes 7 to 10 working days after you approve the artwork. We deliver across Bangladesh."
  );
});

test("several products give the lowest minimum for each unit and the widest time", () => {
  assert.equal(
    describeOrdering([
      item("SQFT", 100, 1, 2),
      item("SQFT", 60, 3, 5),
      item("SET", 1),
    ]),
    "Minimum orders start at 60 sq.ft. or 1 set, depending on the item. Production takes 1 to 5 working days after you approve the artwork. We deliver across Bangladesh."
  );
});

test("missing figures are left out", () => {
  assert.equal(
    describeOrdering([item("PC", null, 0, 0)]),
    "We deliver across Bangladesh."
  );
});
