/**
 * The one address of the public site.
 *
 * Canonicals, og:url, the sitemap, robots, JSON-LD and WhatsApp links are all
 * built here. A production build always uses the canonical origin, whatever
 * NEXT_PUBLIC_SITE_URL contains, because a stray http, a missing www or a
 * trailing slash in that variable is invisible until Google indexes it.
 */
export const CANONICAL_ORIGIN = "https://www.corpomerch.com";

export function resolveOrigin(
  raw: string | undefined,
  isProduction: boolean
): string {
  if (isProduction || !raw) return CANONICAL_ORIGIN;
  try {
    const { hostname, origin } = new URL(raw);
    // Only a local address may differ, so links work in `npm run dev`.
    return hostname === "localhost" || hostname === "127.0.0.1"
      ? origin
      : CANONICAL_ORIGIN;
  } catch {
    return CANONICAL_ORIGIN;
  }
}

export const SITE_ORIGIN = resolveOrigin(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NODE_ENV === "production"
);

/** Absolute URL for a site path: no double slash and no trailing slash. */
export function absoluteUrl(path = "/"): string {
  const clean = `/${path}`.replace(/^\/+/, "/");
  return clean === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${clean}`;
}
