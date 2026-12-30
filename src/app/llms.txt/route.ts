import { DATA_UPDATED, LISTINGS } from "@/lib/catalog";
import { HUBS, hubCount, type Hub } from "@/lib/hubs";
import { formatDate } from "@/lib/listing";
import { ORGS } from "@/lib/orgs";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
/** A short map of the site for AI assistants. Everything here is also on normal pages. */
export function GET() {
  const list = (group: Hub["group"]) => HUBS.filter((h) => h.group === group).map((h) => `- [${h.h1}](${SITE_URL}/${h.slug}): ${hubCount(h)} listings`).join("\n");
  const text = `# ${SITE_NAME}

> A free list of ${LISTINGS.length} internships at ${ORGS.length} institutes, government bodies and companies in India, sorted by city, state, field, pay and closing date. Last updated ${formatDate(DATA_UPDATED, true)}.

We don't take applications or charge students. Each listing links to its page on InternshipsHub, which leads to the organisation. ${LISTINGS.filter((x) => x.ok).length} listings show the date we read their terms on the organisation's own website or job page. For the others, dates and pay should be confirmed with the organisation.

## Start here
- [All internships](${SITE_URL}/)
- [Map of internships by state](${SITE_URL}/internships-by-state)
- [Internships checked on the official page](${SITE_URL}/checked-internships)
- [Institutes](${SITE_URL}/institutes)
- [Companies](${SITE_URL}/companies)
- [Guides to applying](${SITE_URL}/resources)
- [About the list](${SITE_URL}/about)
- [New listings feed](${SITE_URL}/feed.xml)

## By type
${list("type")}

## By field
${list("field")}

## By role
${list("topic")}

## By city
${list("city")}

## By state
${list("state")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
