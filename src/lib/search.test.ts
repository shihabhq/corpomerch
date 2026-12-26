import assert from "node:assert/strict";
import { test } from "node:test";

import { matchByWords } from "./search.ts";

const product = (name: string, tags: string[] = [], subtitle = "") => ({
  name,
  subtitle,
  tags,
});

const products = [
  product("Thermal Flask", ["water bottle"]),
  product("Water Bottle"),
  product("Custom Pen"),
  product("Letter Opener", [], "Opens every envelope"),
  product("X Banner with Stand"),
  product("Gift Box"),
  product("Custom Lanyard / Ribbon"),
];
const find = (query: string) => matchByWords(products, query).map((p) => p.name);

test("plurals, hyphens and slashes do not matter", () => {
  assert.deepEqual(find("Gift boxes"), ["Gift Box"]);
  assert.deepEqual(find("X-banners"), ["X Banner with Stand"]);
  assert.deepEqual(find("Lanyard ribbon"), ["Custom Lanyard / Ribbon"]);
});

test("only whole words match", () => {
  assert.deepEqual(find("Pens"), ["Custom Pen"]);
});

test("a match in the name comes before one in a tag", () => {
  assert.deepEqual(find("bottles"), ["Water Bottle", "Thermal Flask"]);
});

test("a query without words finds nothing", () => {
  assert.deepEqual(find(" - "), []);
});
