import type { Metadata } from "next";
import { Check } from "lucide-react";
import Link from "next/link";
import { RESOURCE_ARTICLES } from "@/lib/resources";
import { jsonLd, pageMeta, SITE_NAME, SITE_URL } from "@/lib/site";
import s from "../pages.module.css";

export const metadata: Metadata = pageMeta({
  title: "Internship Guides: Resume, Cold Email, NOC & Interview Prep",
  description: "Six short guides for Indian students: one-page resumes, emailing IIT and NIT professors, PSU and ministry paperwork, coding interviews, and open source.",
  path: "/resources",
});

export default function Guides() {
  return (
    <main id="main" className="wrap page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
        "@context": "https://schema.org",
        "@graph": RESOURCE_ARTICLES.map((a) => ({ "@type": "Article", headline: a.title.slice(0, 110), description: a.summary, url: `${SITE_URL}/resources#${a.slug}`, inLanguage: "en-IN", author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL }, publisher: { "@id": `${SITE_URL}/#org` } })),
      })} />
      <h1 className="display">Guides</h1>
      <p className="lead" style={{ marginTop: 18 }}>Short reads for the parts of applying that trip people up.</p>
      <div className={s.guides}>
        <nav className={s.toc} aria-label="Guides">{RESOURCE_ARTICLES.map((a) => <a key={a.slug} href={`#${a.slug}`}>{a.title}</a>)}</nav>
        <div>
          {RESOURCE_ARTICLES.map((a) => (
            <article key={a.slug} id={a.slug} className={s.guide}>
              <h2 className="title">{a.title}</h2>
              <p className="lead">{a.summary}</p>
              <ul className={s.key}>{a.highlights.map((h) => <li key={h}><Check className="icon" strokeWidth={2.6} aria-hidden="true" />{h}</li>)}</ul>
              <div className="prose">
                {a.sections.map((x) => <section key={x.heading}><h2 style={{ fontSize: "1.25rem" }}>{x.heading.replace(/^\d+\.\s*/, "")}</h2><p>{x.body}</p></section>)}
              </div>
            </article>
          ))}
          <Link href="/#listings" className="btn btn-accent">Browse internships</Link>
        </div>
      </div>
    </main>
  );
}
