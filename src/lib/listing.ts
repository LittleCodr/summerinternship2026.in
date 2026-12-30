/**
 * Browser-safe listing helpers. Nothing here may import the listings data:
 * that file is 2.3 MB, and importing it from a client component ships it to every visitor.
 */
export type Mode = "Remote" | "Hybrid" | "On-site";

export type Lite = {
  id: string;
  title: string;
  org: string;
  orgHref: string;
  /** File name in /public/photos */
  img: string;
  loc: string;
  city: string;
  cat: string;
  domain: string;
  mode: Mode;
  stipend: string;
  /** Highest stated monthly figure in rupees, 0 when none is stated */
  pay: number;
  dur: string;
  durB: string;
  elig: string;
  deadline: string;
  posted: string;
  /** i IIT, n NIT, t IIIT, g government, r research, c company, w winter, l search lead, p paid, u unpaid */
  flags: string;
  /** Places on the map, by key, separated by spaces */
  at?: string;
  /** Day the details were read on the organisation's own website */
  ok?: string;
  /** Only present when it differs from the default InternshipsHub address */
  apply?: string;
};

export type Block = { title: string; content?: string; list?: string[] };

export const has = (x: Lite, flag: string) => x.flags.includes(flag);
export const applyUrl = (x: Pick<Lite, "id" | "apply">) =>
  x.apply || `https://internshipshub.in/internships/${x.id}`;

export const DOMAINS = [
  { key: "Software & Web", short: "Software", slug: "software-internships" },
  { key: "AI/ML", short: "AI and ML", slug: "ai-ml-internships" },
  { key: "Data Science", short: "Data", slug: "data-science-internships" },
  { key: "Hardware & Core", short: "Core engineering", slug: "core-engineering-internships" },
  { key: "Finance & Product", short: "Business", slug: "finance-product-internships" },
  { key: "Design, Marketing & Media", short: "Design and media", slug: "design-marketing-internships" },
  { key: "Policy & Govt", short: "Law and policy", slug: "law-policy-internships" },
  { key: "Research & Science", short: "Science", slug: "science-internships" },
] as const;

/** Hues step round the wheel by the golden angle from the brand blue, so neighbours never look alike. */
export const domainHue = (domain: string) => {
  const i = Math.max(0, DOMAINS.findIndex((d) => d.key === domain));
  return Math.round((252.6 + i * 137.5) % 360);
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const isDated = (d?: string) => /^\d{4}-\d{2}-\d{2}/.test(d || "");
export function formatDate(d: string, withYear = false) {
  if (!isDated(d)) return d || "Rolling";
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ""}`;
}

/** Whole days from today to the deadline, in Indian time. Negative once it has passed. */
export function daysLeft(deadline: string, now: number): number | null {
  if (!isDated(deadline)) return null;
  const end = Date.parse(`${deadline.slice(0, 10)}T23:59:59+05:30`);
  return Math.floor((end - now) / 86400000);
}

/** Undated deadlines that already say something useful, such as "All year" or "Opens 16 February 2027" */
const SAYS_WHEN = /^(opens|monthly|all year|dates|ask|several)\b/i;
/** The same, for the middle of a sentence: "closes 15 January 2027", "all year" */
export const closesInline = (deadline: string) => closesLabel(deadline, null).replace(/^./, (c) => c.toLowerCase());
export function closesLabel(deadline: string, now: number | null): string {
  if (!isDated(deadline)) return SAYS_WHEN.test(deadline) ? deadline : "Open until filled";
  const d = now === null ? null : daysLeft(deadline, now);
  if (d === null || d > 30) return `Closes ${formatDate(deadline)}`;
  if (d < 0) return `Closed ${formatDate(deadline)}`;
  if (d === 0) return "Closes today";
  if (d === 1) return "Closes tomorrow";
  return `${d} days left`;
}

export type Filters = {
  q: string;
  kind: string;
  domain: string;
  city: string;
  mode: string;
  pay: string;
  duration: string;
  closes: string;
  level: string;
  leads: boolean;
  sort: string;
};

export const NO_FILTERS: Filters = {
  q: "", kind: "", domain: "", city: "", mode: "", pay: "", duration: "", closes: "", level: "", leads: false, sort: "closing",
};

export const KINDS = [
  { key: "", label: "All" },
  { key: "iit", label: "IITs", flag: "i" },
  { key: "nit", label: "NITs", flag: "n" },
  { key: "iiit", label: "IIITs", flag: "t" },
  { key: "govt", label: "Government", flag: "g" },
  { key: "research", label: "Research", flag: "r" },
  { key: "company", label: "Companies", flag: "c" },
  { key: "winter", label: "Winter programmes", flag: "w" },
] as const;

/** Old links used ?filter=IIT and similar. Keep them working. */
export const LEGACY_KIND: Record<string, string> = {
  IIT: "iit", NIT: "nit", IIIT: "iiit", Government: "govt", Govt: "govt",
  Research: "research", Corporate: "company", Winter: "winter",
};

const SYNONYMS: Record<string, string> = {
  bangalore: "bengaluru", sde: "software", swe: "software", ml: "machine learning",
  govt: "government", gurgaon: "gurugram",
};

const hayCache = new WeakMap<Lite, string>();
function hay(x: Lite) {
  let h = hayCache.get(x);
  if (!h) {
    h = `${x.title} ${x.org} ${x.loc} ${x.domain} ${x.cat} ${x.mode} ${x.city}`.toLowerCase();
    h += has(x, "g") ? " government psu" : "";
    h = h.replace(/bangalore/g, "bangalore bengaluru").replace(/gurgaon/g, "gurgaon gurugram")
      .replace(/ai\/ml/g, "ai ml machine learning");
    hayCache.set(x, h);
  }
  return h;
}

export function applyFilters(all: Lite[], f: Filters, now: number | null): Lite[] {
  const words = f.q.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const flag = KINDS.find((k) => k.key === f.kind && "flag" in k) as { flag: string } | undefined;
  const out = all.filter((x) => {
    if (!f.leads && has(x, "l")) return false;
    if (flag && !has(x, flag.flag)) return false;
    if (f.domain && x.domain !== f.domain) return false;
    if (f.city && x.city !== f.city) return false;
    if (f.mode && x.mode !== f.mode) return false;
    if (f.pay === "paid" && !has(x, "p")) return false;
    if (f.pay === "unpaid" && !has(x, "u")) return false;
    if (/^\d/.test(f.pay) && x.pay < Number(f.pay)) return false;
    if (f.duration && x.durB !== f.duration) return false;
    if (f.level && x.elig !== f.level && x.elig !== "All / Open") return false;
    if (now !== null) {
      const d = daysLeft(x.deadline, now);
      if (d !== null && d < 0) return false;
      if (f.closes === "rolling" ? d !== null : f.closes && (d === null || d > Number(f.closes))) return false;
    }
    if (words.length) {
      const h = hay(x);
      if (!words.every((w) => h.includes(w) || (SYNONYMS[w] && h.includes(SYNONYMS[w])))) return false;
    }
    return true;
  });
  const q = f.q.trim().toLowerCase();
  const rank = (x: Lite) => (q ? (x.org.toLowerCase().startsWith(q) ? 0 : x.title.toLowerCase().includes(q) ? 1 : 2) : 0);
  const dl = (x: Lite) => (isDated(x.deadline) ? x.deadline : "9999");
  return out.sort((a, b) =>
    f.sort === "pay" ? b.pay - a.pay || dl(a).localeCompare(dl(b))
    : f.sort === "new" ? b.posted.localeCompare(a.posted)
    : rank(a) - rank(b) || dl(a).localeCompare(dl(b)) || b.pay - a.pay
  );
}

export { SHARDS, shardOf } from "./shard.mjs";
