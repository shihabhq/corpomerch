import assert from "node:assert/strict";
import { test } from "node:test";

import { absoluteUrl, CANONICAL_ORIGIN, resolveOrigin } from "./url.ts";

test("production ignores the environment variable", () => {
  for (const raw of [
    undefined,
    "http://corpomerch.com/",
    "https://corpomerch.com",
    "https://www.corpomerch.com/",
    "http://localhost:3000",
    "not a url",
  ]) {
    assert.equal(resolveOrigin(raw, true), CANONICAL_ORIGIN);
  }
});

test("development may only use a local address", () => {
  assert.equal(
    resolveOrigin("http://localhost:3000/", false),
    "http://localhost:3000"
  );
  assert.equal(
    resolveOrigin("http://corpomerch.com/", false),
    CANONICAL_ORIGIN
  );
});

test("absoluteUrl never produces a double or trailing slash", () => {
  assert.equal(absoluteUrl("/"), CANONICAL_ORIGIN);
  assert.equal(absoluteUrl("products"), `${CANONICAL_ORIGIN}/products`);
  assert.equal(absoluteUrl("//products"), `${CANONICAL_ORIGIN}/products`);
  assert.equal(
    absoluteUrl("/#organization"),
    `${CANONICAL_ORIGIN}/#organization`
  );
});
