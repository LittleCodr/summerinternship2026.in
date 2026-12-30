import type { Metadata } from "next";
import { Map as MapIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ListPage, { join, summarise } from "@/components/ListPage";
import { answers } from "@/lib/answers";
import { DATA_UPDATED } from "@/lib/catalog";
import { cityName } from "@/lib/cities";
import { HUBS, hubListings, tally, type Hub } from "@/lib/hubs";
import { DOMAINS, domainHue } from "@/lib/listing";
import { photoForHub, photoForState } from "@/lib/photos";
import { pageMeta } from "@/lib/site";
import s from "@/components/ListPage.module.css";

type Props = { params: Promise<{ hub: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => HUBS.map((h) => ({ hub: h.slug }));
const find = (slug: string) => HUBS.find((h) => h.slug === slug);

function intro(h: Hub) {
  const items = hubListings(h);
  const place = h.group === "city" || h.group === "state";
  const subject = place ? "internships" : h.name;
  const base = summarise(items, subject);
  if (h.towns?.length) return { items, lead: h.towns.length > 1 ? `${base} You'll find them in ${h.towns.length} places, from ${h.towns[0]} to ${h.towns.at(-1)}.` : base };
  if (place) return { items, lead: base };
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
  const ok = items.filter((x) => x.ok);
  const checked = h.group === "state" && ok.length ? `We checked ${ok.length === 1 ? "one of these" : `${ok.length} of these`} on the official site: ${join([...new Set(ok.map((x) => x.org))].slice(0, 4))}. ` : "";
  const note = h.note || `${checked}The most common field here is ${DOMAINS.find((d) => d.key === top)?.short || top}. ${join(topOrgs)} have the most openings${remote ? `, and ${remote} ${remote === 1 ? "role is" : "roles are"} hybrid, so you may not need to be there every day` : ""}. ${h.code ? "Towns in the same state can be hours apart, so check which one the work is in before you plan the move." : "Ask about the reporting address before you book a room, since many offices are far from the centre."}`;
  return (
    <ListPage
      path={`/${h.slug}`} h1={h.h1} lead={lead} items={items} img={(h.code && (photoForState(h.code) ?? items[0].img)) || (h.group === "topic" && (items.find((x) => x.ok && x.city) ?? items[0]).img) || photoForHub(h.slug)} hue={domainHue(field?.key || top)}
      crumbs={[{ name: "Home", href: "/" }]} note={note} faq={answers(h, items)} updated={DATA_UPDATED.slice(0, 10)} noteTitle={h.group === "city" || h.group === "state" ? `Working in ${h.h1.replace("Internships in ", "")}` : "Before you apply"} related={related}
    >
      {h.code && <p className={s.onMap}><Link href={`/internships-by-state#${h.slug.replace("internships-in-", "")}`} className="btn btn-line"><MapIcon className="icon" />See {h.h1.replace("Internships in ", "")} on the map</Link></p>}
    </ListPage>
  );
}
