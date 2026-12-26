/**
 * Where a visitor first came from. Kept in their own browser and sent only with
 * a request for a quotation. No cookie and no third party.
 */

export interface Attribution {
  landingPath: string | null;
  /** Origin and path of the first referring page, without its query. */
  firstReferrer: string | null;
  utm: Partial<Record<UtmKey, string>> | null;
}

const UTM_KEYS = ["source", "medium", "campaign", "term", "content"] as const;
type UtmKey = (typeof UTM_KEYS)[number];

/**
 * Checked in order, so gemini.google.com is not counted as Google. Each entry
 * matches the domain itself and its subdomains.
 */
const CHANNELS: [channel: string, domains: string[]][] = [
  ["gemini", ["gemini.google.com", "bard.google.com"]],
  ["copilot", ["copilot.microsoft.com", "copilot.cloud.microsoft"]],
  ["chatgpt", ["chatgpt.com", "chat.openai.com", "openai.com"]],
  ["perplexity", ["perplexity.ai"]],
  ["claude", ["claude.ai"]],
  // Mail and documents are people sending links, not a Google search.
  ["other", ["mail.google.com", "docs.google.com", "com.google.android.gm"]],
  ["google", ["com.google.android.googlequicksearchbox"]],
  ["bing", ["bing.com"]],
  ["facebook", ["facebook.com", "fb.com", "fb.me", "com.facebook.katana"]],
  ["linkedin", ["linkedin.com", "lnkd.in", "com.linkedin.android"]],
];

function channelForHost(host: string): string {
  const match = CHANNELS.find(([, domains]) =>
    domains.some((d) => host === d || host.endsWith(`.${d}`))
  );
  if (match) return match[0];
  // google.com, google.com.bd, www.google.co.uk
  return /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host)
    ? "google"
    : "other";
}

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
};

/**
 * google, bing, chatgpt, perplexity, gemini, copilot, claude, facebook,
 * linkedin, direct or other. null when nothing was recorded.
 *
 * utm_source comes first: ChatGPT and many apps send it but no referrer.
 */
export function deriveChannel({
  landingPath,
  firstReferrer,
  utm,
}: Attribution): string | null {
  const source = utm?.source?.toLowerCase();
  if (source) {
    const byName = CHANNELS.find(([channel]) => channel === source)?.[0];
    const channel = byName ?? channelForHost(source);
    if (channel !== "other") return channel;
  }
  if (firstReferrer) return channelForHost(hostOf(firstReferrer));
  if (source) return "other";
  return landingPath ? "direct" : null;
}

/** Read once, on the first page of the first visit. */
export function readAttribution(url: string, referrer: string): Attribution {
  const { hostname, pathname, searchParams } = new URL(url);
  const utm = Object.fromEntries(
    UTM_KEYS.flatMap((key) => {
      const value = searchParams.get(`utm_${key}`)?.trim().slice(0, 120);
      return value ? [[key, value]] : [];
    })
  );
  const host = hostOf(referrer);
  const external = host !== "" && host !== hostname;
  // The query of another site can hold private text, so it is dropped.
  const cleanReferrer = referrer.split(/[?#]/)[0].slice(0, 300);

  return {
    landingPath: pathname.slice(0, 300),
    firstReferrer: external ? cleanReferrer : null,
    utm: Object.keys(utm).length > 0 ? utm : null,
  };
}

/** The same checks again on the server, because the browser sent it. */
export function cleanAttribution(input: unknown): Attribution {
  const raw = (input ?? {}) as Record<string, unknown>;
  const text = (value: unknown) =>
    typeof value === "string" ? value.slice(0, 300) || null : null;
  const rawUtm = (raw.utm ?? {}) as Record<string, unknown>;
  const utm = Object.fromEntries(
    UTM_KEYS.flatMap((key) => {
      const value = text(rawUtm[key]);
      return value ? [[key, value.slice(0, 120)]] : [];
    })
  );
  return {
    landingPath: text(raw.landingPath),
    firstReferrer: text(raw.firstReferrer),
    utm: Object.keys(utm).length > 0 ? utm : null,
  };
}

// ─── Browser only ────────────────────────────────────────────────────────────

const STORAGE_KEY = "corpomerch-first-visit";
const KEEP_MS = 90 * 24 * 60 * 60 * 1000;

/** Used when the browser blocks storage. */
let inMemory: Attribution | null = null;

/** The first visit of the last 90 days, recording this one if it is the first. */
export function firstVisit(): Attribution {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as
      (Attribution & { at: number }) | null;
    if (saved && Date.now() - saved.at < KEEP_MS) return saved;
  } catch {
    // Fall through and record this visit.
  }
  inMemory ??= readAttribution(window.location.href, document.referrer);
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...inMemory, at: Date.now() })
    );
  } catch {
    // Storage is blocked: `inMemory` lasts until the page is closed.
  }
  return inMemory;
}
