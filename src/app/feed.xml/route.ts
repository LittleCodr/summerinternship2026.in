import { DATA_UPDATED, LISTINGS } from "@/lib/catalog";
import { closesInline } from "@/lib/listing";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const rfc = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00+05:30`).toUTCString();

/** The newest listings we have read at the source, for feed readers and anything else that wants to follow along. */
export function GET() {
  const items = LISTINGS.filter((x) => x.ok && x.posted).sort((a, b) => b.posted.localeCompare(a.posted) || a.id.localeCompare(b.id)).slice(0, 80);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${esc(SITE_NAME)}: new internships</title>
<link>${SITE_URL}</link>
<atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Internships in India that we have read on the organisation's own website or job page, newest first.</description>
<language>en-IN</language>
<lastBuildDate>${rfc(DATA_UPDATED)}</lastBuildDate>
${items.map((x) => `<item><title>${esc(`${x.title}, ${x.org}`)}</title><link>${SITE_URL}/internships/${x.id}</link><guid>${SITE_URL}/internships/${x.id}</guid><pubDate>${rfc(x.posted)}</pubDate><category>${esc(x.domain)}</category><description>${esc(`${x.loc}. ${x.stipend}. Length: ${x.dur}. Apply by: ${closesInline(x.deadline)}.`)}</description></item>`).join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
