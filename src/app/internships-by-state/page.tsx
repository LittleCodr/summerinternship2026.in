import type { Metadata } from "next";
import Link from "next/link";
import IndiaMap from "@/components/map/IndiaMap";
import { stateListings } from "@/lib/hubs";
import { closesInline } from "@/lib/listing";
import { mapData } from "@/lib/map";
import { jsonLd, pageMeta, SITE_URL } from "@/lib/site";
import s from "./page.module.css";

const data = mapData();
const withWork = data.states.filter((x) => x.n);

export const metadata: Metadata = pageMeta({
  title: "Internships by State in India 2026–27: Interactive Map",
  description: `Explore ${data.onMap} internships across ${withWork.length} states and union territories on one map of India. Zoom into a state to see its towns, deadlines and stipends.`,
  path: "/internships-by-state",
});

export default function ByState() {
  const list = [...withWork].sort((a, b) => a.name.localeCompare(b.name));
  const none = data.states.filter((x) => !x.n).map((x) => x.name);
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "BreadcrumbList", itemListElement: [{ name: "Home", href: "" }, { name: "Internships by state", href: "/internships-by-state" }].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })) },
          { "@type": "ItemList", name: "Internships by state", itemListElement: list.filter((x) => x.href).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: `${SITE_URL}${x.href}` })) },
        ],
      })} />
      <IndiaMap data={data} as="h1" />
      <section className={`wrap ${s.list}`} aria-labelledby="every">
        <h2 id="every" className="title">What’s open in each state</h2>
        <p className="lead">The first few to look at in every state. Those we checked on the organisation’s own website come first.</p>
        <div className={s.grid}>
          {list.map((x) => {
            const items = [...stateListings(x.c)].sort((a, b) => Number(Boolean(b.ok)) - Number(Boolean(a.ok))).slice(0, 3);
            return (
              <article key={x.c}>
                <h3 className="sub">{x.href ? <Link href={x.href} prefetch={false}>{x.name}</Link> : x.name} <span className="muted nums">{x.n}</span></h3>
                <ul>
                  {items.map((i) => <li key={i.id}><Link href={`/internships/${i.id}`} prefetch={false}>{i.title}</Link><span>{i.org}, {closesInline(i.deadline)}</span></li>)}
                </ul>
              </article>
            );
          })}
        </div>
        {none.length > 0 && <p className={s.none}>We have nothing for {none.join(" or ")} yet. If you know of a real one there, <Link className="link" href="/contact">tell us</Link>.</p>}
      </section>
    </main>
  );
}
