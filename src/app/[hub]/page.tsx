import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ListPage, { join, summarise } from "@/components/ListPage";
import { cityName } from "@/lib/cities";
import { HUBS, hubListings, tally, type Hub } from "@/lib/hubs";
import { DOMAINS, domainHue } from "@/lib/listing";
import { pageMeta } from "@/lib/site";

type Props = { params: Promise<{ hub: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => HUBS.map((h) => ({ hub: h.slug }));
const find = (slug: string) => HUBS.find((h) => h.slug === slug);

function intro(h: Hub) {
  const items = hubListings(h);
  const subject = h.group === "city" ? "internships" : h.name;
  const base = summarise(items, subject);
  if (h.group === "city") return { items, lead: base };
  const cities = tally(items.filter((x) => x.city), (x) => x.city).slice(0, 3).map(([k]) => cityName(k));
  return { items, lead: cities.length > 1 && h.slug !== "remote-internships" ? `${base} Most are in ${join(cities)}.` : base };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const h = find((await params).hub);
  if (!h) return {};
  const { items, lead } = intro(h);
  const orgs = tally(items, (x) => x.org).slice(0, 2).map(([o]) => o);
  return pageMeta({ title: h.title, description: `${lead} Includes ${join(orgs)}.`, path: `/${h.slug}` });
}

export default async function HubPage({ params }: Props) {
  const h = find((await params).hub);
  if (!h) notFound();
  const { items, lead } = intro(h);
  const field = DOMAINS.find((d) => d.slug === h.slug);
  const top = tally(items, (x) => x.domain)[0][0];
  // Related pages share the most listings with this one
  const ids = new Set(items.map((x) => x.id));
  const related = HUBS.filter((o) => o.slug !== h.slug)
    .map((o) => ({ o, n: hubListings(o).filter((x) => ids.has(x.id)).length, same: o.group === h.group }))
    .filter((r) => r.n > 0 || r.same).sort((a, b) => b.n - a.n).slice(0, 12)
    .map(({ o }) => ({ name: o.h1, href: `/${o.slug}` }));
  const remote = items.filter((x) => x.mode === "Hybrid").length;
  const topOrgs = tally(items, (x) => x.org).slice(0, 3).map(([o]) => o);
  const note = h.note || `The most common field here is ${DOMAINS.find((d) => d.key === top)?.short || top}. ${join(topOrgs)} have the most openings${remote ? `, and ${remote} ${remote === 1 ? "role is" : "roles are"} hybrid, so you may not need to be in the city every day` : ""}. Ask about the reporting address before you book a room, since many offices are far from the centre.`;
  return (
    <ListPage
      path={`/${h.slug}`} h1={h.h1} lead={lead} items={items} seed={`hub-${h.slug}`} hue={domainHue(field?.key || top)}
      crumbs={[{ name: "Home", href: "/" }]} note={note} noteTitle={h.group === "city" ? `Working in ${h.h1.replace("Internships in ", "")}` : "Before you apply"} related={related}
    />
  );
}
