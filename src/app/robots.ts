import type { MetadataRoute } from "next";

import { absoluteUrl, SITE_ORIGIN } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Pages that must stay out of search say noindex, and Google has to be
        // able to open them to see that.
        disallow: ["/api/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_ORIGIN,
  };
}
