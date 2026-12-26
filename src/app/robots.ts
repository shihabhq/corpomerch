import type { MetadataRoute } from "next";

import { absoluteUrl, SITE_ORIGIN } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /cart is per-visitor and has nothing to index; /api is machine-only.
        disallow: ["/api/", "/cart"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_ORIGIN,
  };
}
