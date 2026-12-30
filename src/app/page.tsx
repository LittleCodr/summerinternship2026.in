import type { Metadata } from "next";
import Link from "next/link";
import Explorer from "@/components/Explorer";
import Directory, { type Group } from "@/components/home/Directory";
import Fields, { type Field } from "@/components/home/Fields";
import Stage from "@/components/home/Stage";
import IndiaMap from "@/components/map/IndiaMap";
import { ALL_LITE, byDeadline, LISTINGS, monthlyRupees } from "@/lib/catalog";
import { cityName } from "@/lib/cities";
import { HUBS, hubCount, median, rupees, tally } from "@/lib/hubs";
import { mapData } from "@/lib/map";
import { DOMAINS, domainHue } from "@/lib/listing";
import { ORGS, toOrg } from "@/lib/orgs";
import { RESOURCE_ARTICLES } from "@/lib/resources";
import { jsonLd, pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import s from "./home.module.css";

export const metadata: Metadata = pageMeta({
  title: "Winter Internships 2026–27 in India: IIT, Govt & Company Roles",
  description: `Browse ${LISTINGS.length} internships in India for 2026–27 at IITs, NITs, ministries, PSUs and companies. Filter by city, field and stipend, sorted by deadline.`,
  path: "/",
});

function fieldData(): Field[] {
  return DOMAINS.map((d) => {
    const items = LISTINGS.filter((x) => x.domain === d.key);
    const pays = items.filter((x) => x.pay).map((x) => x.pay);
    const best = items.filter((x) => x.pay).sort((a, b) => b.pay - a.pay)[0];
    const seen = new Set<string>();
    const orgs = [...items].sort((a, b) => b.pay - a.pay).filter((x) => !seen.has(x.org) && seen.add(x.org)).slice(0, 4);
    return {
      key: d.key, name: d.short, hue: domainHue(d.key), slug: d.slug, n: items.length,
      typical: pays.length > 3 ? rupees(median(pays)) : "Rarely stated",
      top: best ? `${rupees(best.pay)} at ${best.org}` : "Not stated",
      orgs: orgs.map((x) => ({ name: x.org, href: x.orgHref })),
    };
  });
}

function groups(): Group[] {
  // Best-paying first within each group, IITs ahead of other institutes
  const top = (o: (typeof ORGS)[number]) => Math.max(...o.internships.map(monthlyRupees)) + (/^IIT /.test(o.name) ? 1e7 : 0);
  const pick = (test: (o: (typeof ORGS)[number]) => boolean, n = 9) => ORGS.filter(test).sort((a, b) => top(b) - top(a) || b.count - a.count).slice(0, n).map(toOrg);
  const inst = ORGS.filter((o) => o.kind === "institute").length;
  return [
    { title: "Institutes", text: "IITs, NITs, IIITs and national labs. Good for research, references and a taste of postgraduate life.", href: "/institutes", cta: `All ${inst} institutes`, orgs: pick((o) => o.kind === "institute") },
    { title: "Government", text: "Ministries, regulators and public sector companies. Start the paperwork early.", href: "/government-internships", cta: "All government roles", orgs: pick((o) => o.kind === "company" && o.internships.some((i) => i.isGovt)) },
    { title: "Companies", text: "From two-person startups to the names your relatives have heard of.", href: "/companies", cta: `All ${ORGS.length - inst} companies`, orgs: pick((o) => o.kind === "company" && !o.internships.some((i) => i.isGovt) && !/agency|IT services/i.test(o.name)) },
  ];
}

const FAQ: [string, string][] = [
  ["When do winter internships in India run?", "Most winter projects run between December and February and last four to eight weeks. Company roles are looser: many start whenever the offer is accepted and run for two to six months."],
  ["Where do I actually apply?", "Each listing has an Apply button that opens its page on InternshipsHub in a new tab. Read the requirements there and follow the steps to the employer or institute. This site never asks you for money."],
  ["Which internships are paid?", `${LISTINGS.filter((x) => x.pay).length} of the ${LISTINGS.length} listings state a monthly figure in rupees. Use the stipend filter to see only those. Where a listing says the amount isn't stated, ask before you accept.`],
  ["Why are some listings hidden at first?", "They describe a kind of role in a city, such as SEO interns in Delhi, but don't name an employer. Switch them on above the list if you want to look through them."],
  ["Are my saved internships private?", "Yes. Saved listings and statuses stay in this browser. There's no account, so clearing your browser data clears them too."],
];

export default function Home() {
  const first = [...LISTINGS].sort(byDeadline).slice(0, 12);
  const cities = [{ value: "", label: "Any city" }, ...tally(LISTINGS.filter((x) => x.city), (x) => x.city).filter(([, n]) => n >= 4).map(([value, n]) => ({ value, label: cityName(value), hint: String(n) }))];
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: SITE_NAME, inLanguage: "en-IN", publisher: { "@id": `${SITE_URL}/#org` } },
          { "@type": "ItemList", name: "Internships closing soon", itemListElement: first.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/internships/${x.id}` })) },
        ],
      })} />
      <Stage />
      <IndiaMap data={mapData()} />
      <Explorer first={first} total={LISTINGS.length} leads={ALL_LITE.length - LISTINGS.length} size={Buffer.byteLength(JSON.stringify(ALL_LITE))} cities={cities} />
      <Fields fields={fieldData()} />
      <Directory groups={groups()} />

      <section className={`wrap ${s.guides}`} aria-labelledby="guides-title">
        <h2 id="guides-title" className="title">Before you hit apply</h2>
        <ul className={s.guideList}>
          {RESOURCE_ARTICLES.map((a) => (
            <li key={a.slug}><Link href={`/resources#${a.slug}`} prefetch={false}><span className="sub">{a.title}</span><span className="muted">{a.summary}</span></Link></li>
          ))}
        </ul>
      </section>

      <section className={`wrap ${s.faq}`} aria-labelledby="faq-title">
        <h2 id="faq-title" className="title">Good questions</h2>
        <div>
          {FAQ.map(([q, a]) => <details key={q} name="faq"><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}
        </div>
      </section>

      <nav className={`wrap ${s.cities}`} aria-labelledby="cities-title">
        <h2 id="cities-title" className="sub">Internships by city</h2>
        <div>{HUBS.filter((h) => h.group === "city").map((h) => <Link key={h.slug} href={`/${h.slug}`} prefetch={false} className="btn btn-line btn-sm">{h.h1.replace("Internships in ", "")} <span className="muted nums">{hubCount(h)}</span></Link>)}</div>
      </nav>
    </main>
  );
}
