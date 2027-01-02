import { ALL_LITE, LISTINGS } from "@/lib/catalog";
import { cityName } from "@/lib/cities";
import { HUBS, tally } from "@/lib/hubs";
import { formatDate, type Lite } from "@/lib/listing";
import { area, faces, H, ridge, trees, W } from "@/lib/ridges";
import { mapData } from "@/lib/map";
import type { FilmData } from "./film";
import FilmMap from "./FilmMap";
import HeroSearch from "./HeroSearch";
import StageMotion from "./StageMotion";
import s from "./Stage.module.css";

const r1 = ridge({ seed: 4, base: 560, amp: 90, freq: 5, rough: 0.5, step: 16 });
const r2 = ridge({ seed: 11, base: 650, amp: 105, freq: 4, rough: 0.55, step: 10, peaks: [[1150, 280, 400], [380, 130, 330], [1500, 150, 260]] });
const r3 = ridge({ seed: 23, base: 735, amp: 84, freq: 5, rough: 0.52, step: 12, peaks: [[120, 120, 330], [840, 50, 260]] });
const r4 = ridge({ seed: 31, base: 826, amp: 50, freq: 3, rough: 0.42, step: 16 });
const r5 = ridge({ seed: 47, base: 895, amp: 46, freq: 2, rough: 0.35, step: 20 });

/** A smooth line just under the blue ridge for the city names to travel along */
const road = (() => {
  const pts = r3.filter((_, i) => i % 9 === 0).map(([x], i, all) => {
    const near = r3.filter(([px]) => Math.abs(px - x) < 150);
    return [x, near.reduce((a, p) => a + p[1], 0) / near.length + 30, i, all.length] as const;
  });
  let d = `M${Math.round(pts[0][0])} ${Math.round(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2;
    d += `Q${Math.round(pts[i - 1][0])} ${Math.round(pts[i - 1][1])} ${Math.round(mx)} ${Math.round(my)}`;
  }
  return d;
})();

const SHOWN_DAYS = 8;

function filmData(places: string[]): FilmData {
  const spot = new Map(places.map((k, i) => [k, i]));
  const dated = (x: Lite) => /^\d{4}-/.test(x.deadline);
  // A column a day, because most listings close within a few days of each other and a weekly column would hide that.
  const days = [...new Set(LISTINGS.filter(dated).map((x) => x.deadline.slice(0, 10)))].sort().slice(0, SHOWN_DAYS);
  const later = LISTINGS.some((x) => dated(x) && !days.includes(x.deadline.slice(0, 10)));
  const open = LISTINGS.some((x) => !dated(x));
  const week = LISTINGS.map((x) => (dated(x) ? (days.indexOf(x.deadline.slice(0, 10)) + 1 || days.length + 1) - 1 : days.length + Number(later)));
  const weeks = [...days.map((d) => formatDate(d)), ...(later ? ["Later"] : []), ...(open ? ["Open"] : [])]
    .map((label, i) => ({ label, n: week.filter((k) => k === i).length }));
  return {
    at: LISTINGS.map((x) => (x.at ? spot.get(x.at.split(" ")[0]) ?? -1 : -1)),
    week, weeks,
    // Never the catch-all columns: the words beside the chart name a day, and the lit column has to be that day.
    hot: weeks.slice(0, days.length).reduce((m, k, i) => (k.n > weeks[m].n ? i : m), 0),
  };
}

const Lines = ({ children }: { children: string[] }) =>
  children.map((t, i) => <span key={i} className="rise" style={{ "--i": i } as React.CSSProperties}><span>{t}{" "}</span></span>);

export default function Stage() {
  const map = mapData();
  const data = filmData(map.places.map((p) => p.k));
  const total = LISTINGS.length;
  const busiest = tally(LISTINGS.filter((x) => /^\d{4}-/.test(x.deadline)), (x) => x.deadline)[0];
  const cityHubs = HUBS.filter((h) => h.group === "city");
  const cityOptions = [{ value: "", label: "Anywhere" }, ...cityHubs.map((h) => { const key = h.slug.replace("internships-in-", ""); return { value: key, label: cityName(key), hint: String(LISTINGS.filter(h.test).length) }; })];
  const roadText = map.places.filter((p) => !p.k.startsWith("all-")).slice(0, 26).map((c) => `${c.name} ${c.n}`).join("\u2003");
  const svg = { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMax slice" } as const;

  return (
    <StageMotion>
      <div className={s.view}>
        <div className={s.scene}>
          <div className={s.sun} aria-hidden="true" />
          <div className={s.layer} data-layer aria-hidden="true"><svg {...svg}><path className={s.f1} d={area(r1)} /></svg></div>
          <div className={s.layer} data-layer aria-hidden="true">
            <svg {...svg}>
              <defs>
                <linearGradient id="shade2" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="760"><stop offset="0" stopColor="#4f86c4" stopOpacity=".78" /><stop offset=".45" stopColor="#7ba7d8" stopOpacity=".5" /><stop offset="1" stopColor="#a9c6e6" stopOpacity="0" /></linearGradient>
                <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9c8e8" stopOpacity="0" /><stop offset="1" stopColor="#a9c8e8" stopOpacity=".85" /></linearGradient>
              </defs>
              <path className={s.f2} d={area(r2)} /><path className={s.f2s} d={faces(r2, 11, 16, 2.7)} />
              <rect x="-80" y="600" width={W + 160} height="200" fill="url(#mist)" />
            </svg>
          </div>
          <div className={s.head}>
            <div className="wrap">
              <h1 className="display"><Lines>{["Find your winter", "internship before", "it melts."]}</Lines></h1>
              <p>{ALL_LITE.length} internships in India for 2026–27, from IIT labs to startups, sorted by what closes first.</p>
            </div>
          </div>
          <div className={s.layer} data-layer aria-hidden="true">
            <svg {...svg}>
              <defs><linearGradient id="shade3" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="860"><stop offset="0" stopColor="#1f5796" stopOpacity=".6" /><stop offset="1" stopColor="#1f5796" stopOpacity="0" /></linearGradient></defs>
              <path className={s.f3} d={area(r3)} /><path className={s.f3s} d={faces(r3, 23, 14, 2.6)} />
              <path id="road" d={road} fill="none" />
              <text className={s.road}><textPath href="#road" startOffset="1%" data-road>{roadText}</textPath></text>
            </svg>
          </div>
          <div className={s.layer} data-layer aria-hidden="true"><svg {...svg}><path className={s.f4} d={area(r4) + trees(r4, 31, 15, 16, 50)} /></svg></div>
          <div className={s.layer} data-layer aria-hidden="true"><svg {...svg}><path className={s.f5} d={area(r5) + trees(r5, 47, 24, 50, 140)} /></svg></div>
          <div className="grain" aria-hidden="true" />
          <div className={s.dock}>
            <div className="wrap">
              <HeroSearch cities={cityOptions} links={[["/iit-internships", "IITs"], ["/government-internships", "Government"], ["/paid-internships", "Paid"], ["/remote-internships", "Remote"], ["/ai-ml-internships", "AI and ML"]]} />
            </div>
          </div>
        </div>

        <div className={s.film}>
          <FilmMap data={data} map={map} />
          <div className={s.caps}>
            <div className={s.cap} data-cap="0">
              <h2 className="title"><Lines>{["Every dot", "is one listing."]}</Lines></h2>
              <p>{total} of them, from {new Set(LISTINGS.map((x) => x.org)).size} institutes, ministries and companies.</p>
            </div>
            <div className={s.cap} data-cap="2">
              <h2 className="title"><Lines>{["Then the", "deadlines come."]}</Lines></h2>
              <p>One column for each closing date. {busiest[1]} close on {formatDate(busiest[0])} alone, so start there.</p>
            </div>
          </div>
          <a href="#listings" className={`btn ${s.skip}`}>Skip to the listings</a>
        </div>
      </div>
    </StageMotion>
  );
}
