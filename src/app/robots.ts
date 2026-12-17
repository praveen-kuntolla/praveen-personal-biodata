import type { MetadataRoute } from "next";

/**
 * Allow crawling of public routes so search engines can read the
 * `X-Robots-Tag: noindex, nofollow, noarchive` HTTP header and robots meta tag.
 * Private admin, preview, and API routes remain disallowed.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/preview", "/api"],
      },
    ],
  };
}
