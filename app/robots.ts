import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/recipes", "/about"], disallow: ["/recipes/ideas", "/journal", "/login", "/auth", "/api", "/import", "/scan"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
