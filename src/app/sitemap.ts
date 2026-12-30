import type { MetadataRoute } from "next";
import { DATA_UPDATED } from "@/lib/catalog";
import { HUBS, hubListings } from "@/lib/hubs";
import { ALL_INTERNSHIPS, DUPLICATE_OF, type EnrichedInternship } from "@/lib/internships";
import { ORGS } from "@/lib/orgs";
import { SITE_URL } from "@/lib/site";

// Dates come from the listings, so lastmod only moves when a page really changed.
// Search leads, the saved page and safelink are noindex and stay out.
const changed = (items: Pick<EnrichedInternship, "updatedAt" | "datePosted">[]) =>
  items.map((i) => i.updatedAt || i.datePosted || "").filter((d) => !Number.isNaN(Date.parse(d))).sort().at(-1)?.slice(0, 10) || DATA_UPDATED.slice(0, 10);

export default function sitemap(): MetadataRoute.Sitemap {
  const byId = new Map(ALL_INTERNSHIPS.map((i) => [i.id, i]));
  const url = (path: string, lastModified?: string) => ({ url: `${SITE_URL}${path}`, ...(lastModified ? { lastModified } : {}) });
  const data = DATA_UPDATED.slice(0, 10);
  return [
    ...["", "/internships-by-state", "/institutes", "/companies"].map((p) => url(p, data)),
    ...["/resources", "/about", "/contact", "/privacy", "/terms", "/disclaimer"].map((p) => url(p)),
    ...["accenture", "zerodha", "ather-energy", "zoho", "postman", "skyroot"].map((k) => url(`/${k}-winter-internships`, data)),
    ...HUBS.map((h) => url(`/${h.slug}`, changed(hubListings(h).map((x) => byId.get(x.id)!)))),
    ...ORGS.map((o) => url(`/${o.kind === "institute" ? "institutes" : "companies"}/${o.slug}`, changed(o.internships))),
    ...[...byId.values()].filter((i) => !i.isSearchLead && !DUPLICATE_OF.has(i.id)).map((i) => url(`/internships/${i.id}`, changed([i]))),
  ];
}
