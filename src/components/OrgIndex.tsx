import Link from "next/link";
import { cityName } from "@/lib/cities";
import type { OrganizationSummary } from "@/lib/internships";
import { toLite } from "@/lib/catalog";
import { toOrg } from "@/lib/orgs";
import { jsonLd, SITE_URL } from "@/lib/site";
import Finder from "./Finder";
import s from "./Finder.module.css";

export default function OrgIndex({ h1, lead, noun, path, orgs }: { h1: string; lead: string; noun: string; path: string; orgs: OrganizationSummary[] }) {
  const groups = new Map<string, OrganizationSummary[]>();
  for (const o of [...orgs].sort((a, b) => a.name.localeCompare(b.name))) {
    const c = o.name[0].toUpperCase();
    const k = /[A-Z]/.test(c) ? c : "#";
    groups.set(k, [...(groups.get(k) || []), o]);
  }
  const letters = [...groups.keys()];
  return (
    <main id="main" className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: h1, item: `${SITE_URL}${path}` }] })} />
      <div className={s.top}><h1 className="display">{h1}</h1><p className="lead">{lead}</p></div>
      <Finder total={orgs.length} noun={noun}>
        <nav className={s.jump} aria-label="Jump to a letter">{letters.map((l) => <a key={l} href={l === "#" ? "#num" : `#${l}`} aria-label={l === "#" ? "Numbers" : l}>{l}</a>)}</nav>
        {letters.map((l) => (
          <section key={l} id={l === "#" ? "num" : l} className={s.group}>
            <h2>{l}</h2>
            <ul>{groups.get(l)!.map((o) => {
              const p = toOrg(o);
              const city = toLite(o.internships[0]).city;
              return <li key={o.slug}><Link href={p.href} prefetch={false} data-key={[p.hue, p.seed, p.role, p.pay, p.loc, p.name].join("|")}><span>{o.name}</span><span className="nums">{city ? `${cityName(city)}, ` : ""}{o.count} open</span></Link></li>;
            })}</ul>
          </section>
        ))}
      </Finder>
    </main>
  );
}
