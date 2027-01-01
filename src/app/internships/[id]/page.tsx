import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import { cardStyles, Row } from "@/components/Card";
import Closes from "@/components/Closes";
import { ApplyBar, RecordView, Remind, Share, StatusPicker } from "@/components/ListingTools";
import PhotoCredit from "@/components/PhotoCredit";
import Rich from "@/components/Rich";
import ApplyButton from "@/components/ui/ApplyButton";
import Photo from "@/components/ui/Photo";
import SaveButton from "@/components/ui/SaveButton";
import { byDeadline, LISTINGS, monthlyRupees, toLite } from "@/lib/catalog";
import { cityName } from "@/lib/cities";
import { HUBS, median, rupees } from "@/lib/hubs";
import { ALL_INTERNSHIPS, getRelatedInternships, type EnrichedInternship } from "@/lib/internships";
import { applyUrl, closesLabel, DOMAINS, domainHue, formatDate, isDated, type Lite } from "@/lib/listing";
import { photo } from "@/lib/photos";
import { jsonLd, pageMeta, SITE_URL } from "@/lib/site";
import s from "./page.module.css";

type Props = { params: Promise<{ id: string }> };

// Every listing is built ahead of time. Anything else is a real 404, not a page that says "not found" with a 200.
export const dynamicParams = false;
export const generateStaticParams = () => ALL_INTERNSHIPS.map((i) => ({ id: i.id }));

const find = (id: string) => ALL_INTERNSHIPS.find((i) => i.id === id);
const named = (x: Lite) => (x.title.toLowerCase().includes(x.org.toLowerCase()) || !x.orgHref ? x.title : `${x.title} at ${x.org}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = find((await params).id);
  if (!item) return {};
  const id = item.id;
  const x = toLite(item);
  const base = item.isSearchLead ? `${x.title}, ${x.loc}` : named(x);
  // Same role in two cities: the city is what tells the pages apart.
  const twin = !item.isSearchLead && LISTINGS.some((y) => y.id !== id && y.orgHref === x.orgHref && y.title === x.title);
  const tail = twin ? `, ${x.city && x.loc.includes(",") ? cityName(x.city) : x.loc}` : "";
  // People search with the year, so every title keeps it, even a long one.
  const year = /20\d\d/.test(base) ? "" : " 2026–27";
  const more = !twin && (base + year + ": Stipend & Deadline").length <= 62 ? ": Stipend & Deadline" : "";
  const description = `${named(x)}, ${x.loc}. ${x.stipend}, ${x.dur.toLowerCase()}, ${isDated(x.deadline) ? `apply by ${formatDate(x.deadline, true)}` : closesLabel(x.deadline, null).replace(/^./, (c) => c.toLowerCase())}. See who can apply, what you'll do and how to apply.`;
  return pageMeta({ title: base + tail + year + more, description, path: `/internships/${id}`, type: "article" });
}

/** JobPosting for Google Jobs. Only facts that are in the data: no invented logo, and no directApply, since applying happens elsewhere. */
function jobPosting(item: EnrichedInternship, x: Lite) {
  const today = new Date().toISOString().slice(0, 10);
  if (item.isSearchLead || item.fee || !item.datePosted || Number.isNaN(Date.parse(item.datePosted))) return null;
  if (isDated(item.deadline) && item.deadline.slice(0, 10) < today) return null;
  const esc = (t: string) => t.replace(/\*\*/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const description = (item.contentBlocks || []).map((b) =>
    `<h3>${esc(b.title)}</h3>${b.content ? `<p>${esc(b.content)}</p>` : ""}${b.list ? `<ul>${b.list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` : ""}`).join("");
  const listOf = (title: string) => item.contentBlocks?.find((b) => b.title === title)?.list?.join(". ");
  const places = item.location.replace(/\(.*?\)/g, "").split(/\s*\/\s*|\s*&\s*/).map((p) => p.trim()).filter((p) => p && !/remote|virtual|hybrid|india$|multiple|various|across/i.test(p.replace(/,\s*india$/i, "")));
  const jobLocation = places.map((p) => {
    const [city, region] = p.split(/,\s*/);
    return { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: city, ...(region && !/india/i.test(region) ? { addressRegion: region } : {}), addressCountry: "IN" } };
  });
  const nums = monthlyRupees(item) && /month/i.test(item.stipend) ? (item.stipend.match(/\d[\d,]*/g) || []).map((n) => +n.replace(/,/g, "")).filter((n) => n >= 500) : [];
  return {
    "@context": "https://schema.org", "@type": "JobPosting",
    title: x.title, description: description || esc(item.shortDescription), datePosted: item.datePosted.slice(0, 10),
    ...(isDated(item.deadline) ? { validThrough: `${item.deadline.slice(0, 10)}T23:59:59+05:30` } : {}),
    employmentType: item.employmentType || "INTERN", directApply: false,
    ...(listOf("What you will do") ? { responsibilities: listOf("What you will do") } : {}),
    ...(listOf("Who can apply") ? { qualifications: listOf("Who can apply") } : {}),
    ...(item.checkedAt && item.tags?.length ? { skills: item.tags.join(", ") } : {}),
    identifier: { "@type": "PropertyValue", name: x.org, value: item.id },
    url: `${SITE_URL}/internships/${item.id}`,
    hiringOrganization: { "@type": "Organization", name: x.org, ...(item.orgSite ? { sameAs: item.orgSite } : {}) },
    ...(jobLocation.length ? { jobLocation } : { jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressCountry: "IN" } } }),
    ...(x.mode === "Remote" ? { jobLocationType: "TELECOMMUTE", applicantLocationRequirements: { "@type": "Country", name: "India" } } : {}),
    ...(nums.length ? { baseSalary: { "@type": "MonetaryAmount", currency: "INR", value: { "@type": "QuantitativeValue", ...(nums.length > 1 ? { minValue: Math.min(...nums), maxValue: Math.max(...nums) } : { value: nums[0] }), unitText: "MONTH" } } } : {}),
  };
}

/** What this listing looks like next to the others. Worked out from the data, so it is different for each one. */
function context(x: Lite): string[] {
  const out: string[] = [];
  const field = LISTINGS.filter((y) => y.domain === x.domain);
  const pays = field.filter((y) => y.pay).map((y) => y.pay);
  const short = DOMAINS.find((d) => d.key === x.domain)?.short || x.domain;
  const mid = median(pays);
  if (x.pay && pays.length > 5) {
    const under = Math.round((pays.filter((p) => p < x.pay).length / pays.length) * 100);
    out.push(x.pay > mid
      ? `The top figure, ${rupees(x.pay)} a month, is above the usual ${rupees(mid)} for ${short} roles here. It beats ${under}% of those that state an amount.`
      : x.pay === mid ? `The top figure, ${rupees(x.pay)} a month, is the usual amount for ${short} roles here.`
      : `The top figure, ${rupees(x.pay)} a month, is below the usual ${rupees(mid)} for ${short} roles here, so weigh it against what you'd learn.`);
  } else if (!x.pay && pays.length > 5) out.push(`No monthly rupee figure is given. ${short} roles here that do state one usually pay about ${rupees(mid)}.`);
  if (isDated(x.deadline)) {
    const same = field.filter((y) => y.deadline === x.deadline && y.id !== x.id).length;
    if (same) out.push(`${same} other ${short} ${same === 1 ? "role closes" : "roles close"} on the same day, ${formatDate(x.deadline)}. If you're applying to several, do this one early.`);
  }
  if (x.city) {
    const here = LISTINGS.filter((y) => y.city === x.city && y.id !== x.id).length;
    if (here) out.push(`${here} more ${here === 1 ? "listing is" : "listings are"} in or near ${cityName(x.city)}, which helps if you're planning to stay there.`);
  }
  return out;
}

export default async function InternshipPage({ params }: Props) {
  const item = find((await params).id);
  if (!item) notFound();
  const id = item.id;
  const x = toLite(item);
  const lead = item.isSearchLead;
  const job = jobPosting(item, x);
  const href = applyUrl(x);
  const same = LISTINGS.filter((y) => y.orgHref === x.orgHref && y.id !== id && !lead).sort(byDeadline);
  const related = getRelatedInternships(item, 24).map(toLite).filter((y) => y.orgHref !== x.orgHref && !y.flags.includes("l")).slice(0, 6);
  const hubs = lead ? [] : [...HUBS.filter((h) => h.group === "topic" && h.slug !== "checked-internships" && h.test(x)).slice(0, 2), ...HUBS.filter((h) => h.group !== "topic" && h.test(x)).slice(0, 5)];
  const dir = x.orgHref.startsWith("/institutes") ? { name: "Institutes", href: "/institutes" } : { name: "Companies", href: "/companies" };
  const notes = lead ? [] : context(x);
  const crumbs = [{ name: "Home", href: "/" }, ...(lead ? [] : [dir, { name: x.org, href: x.orgHref }])];
  const apply = <ApplyButton id={id} title={x.title} org={x.org} href={href} label={lead ? "See openings" : "Apply"} />;

  return (
    <main id="main" className={`wrap ${s.page}`} style={{ "--h": domainHue(x.domain) } as CSSProperties}>
      {job && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(job)} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org", "@type": "BreadcrumbList",
        itemListElement: [...crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href}` })), { "@type": "ListItem", position: crumbs.length + 1, name: x.title }],
      })} />
      <RecordView id={id} />

      <header className={s.plate}>
        <ViewTransition name={`photo-${id}`} default="none" share="auto"><Photo id={x.img} alt={photo(x.img).what} wide /></ViewTransition>
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol>{crumbs.map((c) => <li key={c.href}><Link href={c.href} prefetch={false}>{c.name}</Link></li>)}</ol>
        </nav>
        <div>
          <h1>{x.title}</h1>
          <p className={s.org}>{lead ? x.org : <Link href={x.orgHref}>{x.org}</Link>}<span>{x.loc}</span></p>
        </div>
      </header>
      <PhotoCredit id={x.img} />

      <div className={s.cols}>
        <div className={s.main}>
          {lead && <p className={s.lead}>No employer is named for this one. The button takes you to a page about local employers who may be hiring for this kind of role.</p>}
          <div className={`prose ${s.text}`}>
            {(item.contentBlocks || []).map((b, i) => (
              <section key={i}>
                <h2>{b.title.replace(/ & Verification$/, "")}</h2>
                {b.content && <p><Rich text={b.content} /></p>}
                {b.list && <ul>{b.list.map((l, j) => <li key={j}><Rich text={l} /></li>)}</ul>}
              </section>
            ))}
            {!item.contentBlocks?.length && <p>{item.shortDescription}</p>}
            {notes.length > 0 && <section><h2>How it compares</h2>{notes.map((n) => <p key={n}>{n}</p>)}</section>}
            {!lead && (
              <section>
                <h2>Before you apply</h2>
                {item.checkedAt ? <p>
                  We read these details on {x.org}&apos;s own website or job page on {formatDate(item.checkedAt, true)}. The Apply button opens this listing on InternshipsHub, which links to the official page. {item.fee ? "This one charges a fee. Pay it only through the official website, and only once you have checked the amount there." : "Dates and terms can change, so read the official page before you send anything."}
                </p> : <p>The Apply button opens this listing on InternshipsHub, where the steps to reach {x.org} are. Check the dates and stipend against {x.org}&apos;s own site, because they can change after a listing goes up. No genuine internship asks you to pay to join.</p>}
              </section>
            )}
          </div>
        </div>

        <aside className={s.side} aria-label="Key facts and actions">
          <p className={`${s.pay} nums`}>{x.stipend}</p>
          <dl className="nums">
            <div><dt>Apply by</dt><dd>{formatDate(x.deadline, true)} {isDated(x.deadline) && <Closes deadline={x.deadline} className={s.closes} />}</dd></div>
            {item.employmentType && <div><dt>Type</dt><dd>Full-time trainee post</dd></div>}
            <div><dt>Length</dt><dd>{x.dur}</dd></div>
            <div><dt>Work mode</dt><dd>{x.mode}</dd></div>
            <div><dt>Open to</dt><dd>{x.elig === "All / Open" ? "All students" : `${x.elig}s`}</dd></div>
            <div><dt>Field</dt><dd>{DOMAINS.find((d) => d.key === x.domain)?.short || x.domain}</dd></div>
            {item.datePosted && <div><dt>Posted</dt><dd>{formatDate(item.datePosted, true)}</dd></div>}
            {item.checkedAt && <div><dt>Checked</dt><dd>{formatDate(item.checkedAt, true)}</dd></div>}
          </dl>
          <div className={s.go}>{apply}<SaveButton id={id} title={x.title} /></div>
          <div className={s.tools}>
            {isDated(x.deadline) && <Remind id={id} title={named(x)} deadline={x.deadline.slice(0, 10)} />}
            <Share title={named(x)} />
          </div>
          <StatusPicker id={id} title={x.title} />
        </aside>
      </div>

      {same.length > 0 && (
        <section className={s.more} aria-labelledby="same">
          <h2 id="same" className="title">More at {x.org}</h2>
          <ul className={cardStyles.rows}>{same.slice(0, 6).map((y) => <Row key={y.id} x={y} />)}</ul>
          {same.length > 6 && <Link className="btn btn-line" href={x.orgHref}>All {same.length + 1} at {x.org}</Link>}
        </section>
      )}
      <section className={s.more} aria-labelledby="like">
        <h2 id="like" className="title">Similar internships</h2>
        <ul className={cardStyles.rows}>{related.map((y) => <Row key={y.id} x={y} />)}</ul>
        {hubs.length > 0 && <div className={s.hubs}>{hubs.map((h) => <Link key={h.slug} href={`/${h.slug}`} prefetch={false} className="btn btn-line btn-sm">{h.h1}</Link>)}</div>}
      </section>
      <ApplyBar title={x.title} pay={x.stipend}>{apply}</ApplyBar>
    </main>
  );
}
