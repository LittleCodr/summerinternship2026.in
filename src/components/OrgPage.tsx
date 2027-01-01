import { byDeadline, toLite } from "@/lib/catalog";
import { cityName } from "@/lib/cities";
import { HUBS } from "@/lib/hubs";
import type { OrganizationSummary } from "@/lib/internships";
import { domainHue } from "@/lib/listing";
import { pageMeta } from "@/lib/site";
import ListPage, { join, summarise } from "./ListPage";

const listOf = (o: OrganizationSummary) => o.internships.map(toLite).sort(byDeadline);

export function orgMeta(o: OrganizationSummary, dir: string) {
  const items = listOf(o);
  const title = [`${o.name} Internships 2026–27: Roles, Stipend & Dates`].find((t) => t.length <= 62) || `${o.name} Internships 2026–27`;
  return pageMeta({ title, description: `${summarise(items, `internships at ${o.name}`)} ${join(items.slice(0, 2).map((x) => x.title))}.`, path: `/${dir}/${o.slug}` });
}

export default function OrgPage({ o, dir }: { o: OrganizationSummary; dir: "institutes" | "companies" }) {
  const items = listOf(o);
  const x = items[0];
  const cities = [...new Set(items.map((i) => i.city).filter(Boolean))].map(cityName);
  const modes = [...new Set(items.map((i) => i.mode))];
  const levels = new Set(items.map((i) => i.elig));
  const facts = [
    cities.length ? `Based in ${join(cities.slice(0, 4))}.` : "",
    modes.length === 1 && modes[0] === "On-site" ? "Every role listed is on site." : modes.includes("Remote") ? "Some or all of the work can be done remotely." : modes.includes("Hybrid") ? "Some roles are hybrid." : "",
    levels.size === 1 && levels.has("Postgraduate") ? "Open to postgraduates only." : levels.size === 1 && levels.has("Undergraduate") ? "Open to undergraduates." : "",
    x.flags.includes("l") ? "These don't name an employer. Each one leads to a page about local employers who may be hiring." : `Check the details against ${o.name}'s own website before you apply.`,
  ].filter(Boolean).join(" ");
  const related = HUBS.filter((h) => items.some(h.test)).slice(0, 8).map((h) => ({ name: h.h1, href: `/${h.slug}` }));
  return (
    <ListPage
      path={`/${dir}/${o.slug}`} h1={o.name} lead={summarise(items, "internships")} items={items} img={x.img} hue={domainHue(x.domain)}
      crumbs={[{ name: "Home", href: "/" }, { name: dir === "institutes" ? "Institutes" : "Companies", href: `/${dir}` }]}
      note={facts} noteTitle="At a glance" showOrgs={false} related={related}
    />
  );
}
