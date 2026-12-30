import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// /safelink stays crawlable on purpose: a crawler has to read the page to see its noindex.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
