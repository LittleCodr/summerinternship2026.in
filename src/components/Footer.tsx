import Link from "next/link";
import { HUBS } from "@/lib/hubs";
import { area, ridge, trees } from "@/lib/ridges";
import { cityName } from "@/lib/cities";
import s from "./Footer.module.css";

const line = ridge({ seed: 47, base: 880, amp: 46, freq: 2, rough: 0.35, step: 20 });
const edge = area(line, 960) + trees(line, 47, 21, 46, 128);

const label = (h: (typeof HUBS)[number]) =>
  h.group === "city" ? cityName(h.slug.replace("internships-in-", "")) : h.slug === "checked-internships" ? "Checked at the source" : h.h1.replace(/ internships$/i, "");

export default function Footer() {
  const col = (group: string, title: string, items = HUBS.filter((h) => h.group === group)) => (
    <nav aria-label={title}>
      <h2>{title}</h2>
      <ul>{items.map((h) => <li key={h.slug}><Link href={`/${h.slug}`} prefetch={false}>{label(h)}</Link></li>)}</ul>
    </nav>
  );
  return (
    <footer className={s.foot}>
      <svg className={s.trees} viewBox="0 730 1600 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={edge} /></svg>
      <div className={`wrap ${s.in}`}>
        <p className={s.say}>Apply early. The good ones are gone before the snow is.</p>
        <div className={s.cols}>
          {col("type", "By type")}
          {col("field", "By field")}
          {col("topic", "By role")}
          {col("city", "By city")}
          <nav aria-label="Site">
            <h2>Site</h2>
            <ul>
              {[["/#listings", "All internships"], ["/internships-by-state", "By state"], ["/institutes", "Institutes"], ["/companies", "Companies"], ["/resources", "Guides"], ["/saved", "Saved"], ["/feed.xml", "New listings feed"], ["/about", "About"], ["/contact", "Contact"]].map(([href, t]) => (
                <li key={href}><Link href={href} prefetch={false}>{t}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className={s.base}>
          <span>© 2026 Winter Internships. Applications open on <a href="https://internshipshub.in" target="_blank" rel="noopener">InternshipsHub</a>.</span>
          <div>
            <Link href="/privacy" prefetch={false}>Privacy</Link>
            <Link href="/terms" prefetch={false}>Terms</Link>
            <Link href="/disclaimer" prefetch={false}>Disclaimer</Link>
            <Link href="/photo-credits" prefetch={false}>Photo credits</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
