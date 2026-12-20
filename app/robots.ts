import type { MetadataRoute } from "next";
import { SITE } from "@/lib/data";

/**
 * Private/service pages (/auth, /cabinet, /supplier, /notifications, /ogoloshennia/nove)
 * are intentionally NOT disallowed here so Googlebot can crawl and read their
 * `<meta name="robots" content="noindex, nofollow">` tags.
 * Actual private data is protected strictly by server-side auth.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin"],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
