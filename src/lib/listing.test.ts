import assert from "node:assert/strict";
import { test } from "node:test";

import type { ProductCardDTO } from "@/types/catalog";

import { applyListingFilters, parseListingFilters, pickVaried } from "./listing.ts";

const card = (slug: string, over: Partial<ProductCardDTO>) =>
  ({
    slug,
    name: slug,
    unit: "PC",
    minUnitPrice: null,
    effectiveMoq: null,
    hasOptions: false,
    publishedAt: null,
    ...over,
  }) as ProductCardDTO;

const products = [
  card("mug", {
    minUnitPrice: 200,
    effectiveMoq: 50,
    publishedAt: "2026-02-01",
  }),
  card("gift-box", { hasOptions: true, publishedAt: "2026-03-01" }),
  card("banner", { unit: "SQFT", minUnitPrice: 25, effectiveMoq: 10 }),
  card("pen", {
    minUnitPrice: 40,
    effectiveMoq: 100,
    publishedAt: "2026-01-01",
  }),
];

const run = (query: string) =>
  applyListingFilters(products, parseListingFilters(query)).map((p) => p.slug);

test("no query keeps the server order and does not mutate it", () => {
  assert.deepEqual(run(""), ["mug", "gift-box", "banner", "pen"]);
  run("?sort=name");
  assert.deepEqual(run("?sort=nonsense"), ["mug", "gift-box", "banner", "pen"]);
});

test("price sorting puts unpriced products last both ways", () => {
  assert.deepEqual(run("?sort=price-asc"), [
    "banner",
    "pen",
    "mug",
    "gift-box",
  ]);
  assert.deepEqual(run("?sort=price-desc"), [
    "mug",
    "pen",
    "banner",
    "gift-box",
  ]);
});

test("filters exclude products with no value to compare", () => {
  assert.deepEqual(run("?price=0-25"), ["banner"]);
  assert.deepEqual(run("?price=100-"), ["mug"]);
  assert.deepEqual(run("?moq=50"), ["mug", "banner"]);
  assert.deepEqual(run("?unit=SQFT"), ["banner"]);
  assert.deepEqual(run("?variants=1"), ["gift-box"]);
  assert.deepEqual(run("?moq=abc"), ["mug", "gift-box", "banner", "pen"]);
});

test("newest puts products with no date last", () => {
  assert.deepEqual(run("?sort=newest"), ["gift-box", "mug", "pen", "banner"]);
});

test("a short selection takes one product per category first", () => {
  const inCategory = (slug: string, category: string) =>
    card(slug, { primaryCategory: { slug: category, name: category } });
  const picked = pickVaried(
    [
      inCategory("mug-1", "drinkware"),
      inCategory("mug-2", "drinkware"),
      inCategory("pen", "stationery"),
      inCategory("bag", "bags"),
    ],
    4
  );
  assert.deepEqual(
    picked.map((p) => p.slug),
    ["mug-1", "pen", "bag", "mug-2"]
  );
});
