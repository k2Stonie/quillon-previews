import type { MetadataRoute } from "next";

// Disallow everything. There is intentionally no sitemap.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
