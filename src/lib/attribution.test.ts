import assert from "node:assert/strict";
import { test } from "node:test";

import {
  cleanAttribution,
  deriveChannel,
  readAttribution,
} from "./attribution.ts";

const site = "https://www.corpomerch.com";
const channel = (referrer: string, query = "") =>
  deriveChannel(readAttribution(`${site}/products/mug${query}`, referrer));

test("the channel comes from the first referrer", () => {
  const cases: [string, string][] = [
    ["https://www.google.com/", "google"],
    ["https://www.google.com.bd/", "google"],
    ["https://google.co.uk/", "google"],
    ["android-app://com.google.android.googlequicksearchbox/", "google"],
    ["https://mail.google.com/mail/u/0", "other"],
    ["https://gemini.google.com/app", "gemini"],
    ["https://www.bing.com/", "bing"],
    ["https://copilot.microsoft.com/", "copilot"],
    ["https://chatgpt.com/", "chatgpt"],
    ["https://www.perplexity.ai/", "perplexity"],
    ["https://claude.ai/", "claude"],
    ["https://l.facebook.com/", "facebook"],
    ["https://www.linkedin.com/", "linkedin"],
    ["https://notgoogle.com/", "other"],
    ["https://example.com/", "other"],
    ["", "direct"],
    [`${site}/about`, "direct"],
  ];
  for (const [referrer, expected] of cases) {
    assert.equal(channel(referrer), expected, referrer || "(none)");
  }
});

test("utm_source is used when it names a channel", () => {
  assert.equal(channel("", "?utm_source=chatgpt.com"), "chatgpt");
  assert.equal(channel("", "?utm_source=LinkedIn"), "linkedin");
  assert.equal(channel("", "?utm_source=newsletter"), "other");
  assert.equal(channel("https://www.google.com/", "?utm_source=x"), "google");
});

test("the landing page and referrer are stored without their queries", () => {
  assert.deepEqual(
    readAttribution(
      `${site}/products/mug?colour=red&utm_source=a&utm_campaign=b`,
      "https://example.com/x?email=someone"
    ),
    {
      landingPath: "/products/mug",
      firstReferrer: "https://example.com/x",
      utm: { source: "a", campaign: "b" },
    }
  );
});

test("nothing recorded means unknown, not direct", () => {
  assert.equal(deriveChannel(cleanAttribution(undefined)), null);
  assert.deepEqual(cleanAttribution({ landingPath: 5, utm: { evil: "x" } }), {
    landingPath: null,
    firstReferrer: null,
    utm: null,
  });
});
