import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { closesInline, DOMAINS, formatDate, isDated, type Lite } from "@/lib/listing";
import { median, rupees, tally } from "@/lib/hubs";
import type { Answer } from "@/lib/answers";
import { photo } from "@/lib/photos";
import { jsonLd, SITE_URL } from "@/lib/site";
import { cardStyles, Row } from "./Card";
import Photo from "./ui/Photo";
import PhotoCredit from "./PhotoCredit";
import s from "./ListPage.module.css";

type Crumb = { name: string; href: string };
/** Rows with a photo and a save button for the first part, then a light list, so big pages stay quick. */
const RICH_ROWS = 36;

const join = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);

/** A plain-language summary worked out from the listings themselves. */
export function summarise(items: Lite[], subject: string): string {
  const dated = items.filter((x) => isDated(x.deadline));
  const pays = items.filter((x) => x.pay).map((x) => x.pay);
  const next = dated[0];
  const out = [`${items.length} ${items.length === 1 ? subject.replace(/internships/, "internship") : subject}.`];
  if (next) out.push(`The next deadline is ${formatDate(next.deadline, true)}.`);
  if (pays.length > 2) out.push(`${pays.length} state a monthly stipend, usually around ${rupees(median(pays))}.`);
  else if (pays.length) out.push(`The highest stated stipend is ${rupees(Math.max(...pays))} a month.`);
  return out.join(" ");
}

export default function ListPage({ path, h1, lead, items, hue, img, crumbs, note, noteTitle = "Good to know", related, relatedTitle = "Keep looking", showOrgs = true, faq = [], updated, children }: {
  path: string; h1: string; lead: string; items: Lite[]; hue: number; img: string; crumbs: Crumb[]; note?: ReactNode; noteTitle?: string;
  related: Crumb[]; relatedTitle?: string; showOrgs?: boolean; faq?: Answer[]; updated?: string; children?: ReactNode;
}) {
  const orgs = tally(items, (x) => x.orgHref).slice(0, 8).map(([href, n]) => ({ href, n, name: items.find((x) => x.orgHref === href)!.org }));
  const fields = tally(items, (x) => x.domain).slice(0, 6);
  const rest = items.slice(RICH_ROWS);
  return (
    <main id="main" className="wrap page" style={{ "--h": hue, paddingTop: 84 } as CSSProperties}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "BreadcrumbList", itemListElement: [...crumbs, { name: h1, href: path }].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })) },
          { "@type": "CollectionPage", name: h1, description: lead, url: `${SITE_URL}${path}`, inLanguage: "en-IN", ...(updated ? { dateModified: updated } : {}), isPartOf: { "@id": `${SITE_URL}/#site` },
            mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.slice(0, 50).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: `${x.title}, ${x.org}`, url: `${SITE_URL}/internships/${x.id}` })) } },
          ...(faq.length ? [{ "@type": "FAQPage", "@id": `${SITE_URL}${path}#questions`, mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
        ],
      })} />
      <header className={s.head}>
        <Photo id={img} alt={photo(img).what} wide />
        <nav aria-label="Breadcrumb" className={s.crumbs}><ol>{crumbs.map((c) => <li key={c.href}><Link href={c.href} prefetch={false}>{c.name}</Link></li>)}</ol></nav>
        <h1>{h1}</h1>
        <p className="nums">{lead}</p>
      </header>
      <PhotoCredit id={img} />
      <div className={s.cols}>
        <div className={s.list}>
          {children}
          <h2 className="sub">{items.length > 1 ? "Closing first" : "Open now"}</h2>
          <ul className={cardStyles.rows}>{items.slice(0, RICH_ROWS).map((x) => <Row key={x.id} x={x} />)}</ul>
          {rest.length > 0 && (
            <section className={s.rest}>
              <h2 className="sub">{rest.length} more</h2>
              <ul>{rest.map((x) => <li key={x.id}><Link href={`/internships/${x.id}`} prefetch={false}>{x.title}</Link><span className="nums">{x.flags.includes("l") ? x.loc : x.org}, {closesInline(x.deadline)}</span></li>)}</ul>
            </section>
          )}
          {faq.length > 0 && (
            <section className={s.faq} id="questions" aria-labelledby="faq">
              <h2 id="faq" className="sub">Common questions</h2>
              {faq.map((f) => <div key={f.q}><h3>{f.q}</h3><p className="nums">{f.a}</p></div>)}
            </section>
          )}
        </div>
        <aside className={s.side}>
          {note && <section><h2>{noteTitle}</h2><p>{note}</p></section>}
          {showOrgs && orgs.length > 1 && (
            <section><h2>Who has the most</h2><ul className={`${s.tally} nums`}>{orgs.map((o) => <li key={o.href}><Link href={o.href} prefetch={false}>{o.name}<b>{o.n}</b></Link></li>)}</ul></section>
          )}
          {fields.length > 1 && (
            <section><h2>By field</h2><ul className={`${s.tally} nums`}>{fields.map(([k, n]) => { const d = DOMAINS.find((x) => x.key === k); return <li key={k}><Link href={`/${d?.slug}`} prefetch={false}>{d?.short || k}<b>{n}</b></Link></li>; })}</ul></section>
          )}
        </aside>
      </div>
      <nav className={s.rel} aria-labelledby="rel"><h2 id="rel" className="sub">{relatedTitle}</h2><div>{related.map((r) => <Link key={r.href} href={r.href} prefetch={false} className="btn btn-line btn-sm">{r.name}</Link>)}</div></nav>
    </main>
  );
}
export { join };
