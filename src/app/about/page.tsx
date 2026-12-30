import type { Metadata } from "next";
import Link from "next/link";
import { ALL_LITE, DATA_UPDATED, LISTINGS } from "@/lib/catalog";
import { formatDate } from "@/lib/listing";
import { ORGS } from "@/lib/orgs";
import { pageMeta } from "@/lib/site";
import s from "../pages.module.css";

export const metadata: Metadata = pageMeta({
  title: "About Winter Internships 2026",
  description: "Who runs this site, where the internship listings come from, and what to check before you apply.",
  path: "/about",
});

export default function About() {
  return (
    <main id="main" className="wrap page">
      <h1 className="display" style={{ maxWidth: "14ch" }}>One list instead of forty tabs</h1>
      <div className={s.two}>
        <div className="prose" style={{ fontSize: "1.12rem" }}>
          <p>Internships in India are scattered across department pages, ministry notices and careers sites. This site puts them in one place, so you can compare them by city, field, stipend and deadline.</p>
          <h2>Where listings come from</h2>
          <p>Each listing links to its page on InternshipsHub, where you&apos;ll find the application steps. For some, we also open the organisation&apos;s own website or job page and read the terms there. Those carry a <Link className="link" href="/checked-internships">checked date</Link>. Dates and stipends can change after a listing goes up, so check them with the institute or company before you apply.</p>
          <h2>What we don&apos;t do</h2>
          <p>We don&apos;t take applications, charge students or promise anyone a place. If someone asks you to pay for an internship you found here, don&apos;t. <Link className="link" href="/contact">Tell us instead</Link>.</p>
          <h2>Who runs it</h2>
          <p>LittleCodr, a small team working from Varanasi and Bengaluru.</p>
        </div>
        <dl className={`${s.panel} ${s.facts} nums`}>
          <div><dt>Named openings</dt><dd>{LISTINGS.length}</dd></div>
          <div><dt>Institutes and companies</dt><dd>{ORGS.length}</dd></div>
          <div><dt>With a stated stipend</dt><dd>{LISTINGS.filter((x) => x.pay).length}</dd></div>
          <div><dt>No named employer</dt><dd>{ALL_LITE.length - LISTINGS.length}</dd></div>
          <div><dt>Last updated</dt><dd>{formatDate(DATA_UPDATED, true)}</dd></div>
        </dl>
      </div>
    </main>
  );
}
