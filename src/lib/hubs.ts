/** Landing pages for the ways people actually search: by institute type, field, and city. */
import { LISTINGS, byDeadline } from "./catalog";
import { CITIES } from "./cities";
import { DOMAINS, type Lite } from "./listing";
import { PLACES } from "./places";
import { STATES } from "./states.mjs";

export type Hub = {
  slug: string;
  group: "type" | "field" | "topic" | "city" | "state";
  /** Used mid-sentence and in links: "IIT internships" */
  name: string;
  h1: string;
  title: string;
  note?: string;
  test: (x: Lite) => boolean;
  /** State pages only: map code, and towns with listings, busiest first */
  code?: string;
  towns?: string[];
};

const flag = (f: string) => (x: Lite) => x.flags.includes(f);

const TYPE_HUBS: Hub[] = [
  {
    slug: "iit-internships", group: "type", name: "IIT internships", h1: "IIT internships",
    title: "IIT Internships 2026–27: Winter & Summer Research Openings", test: flag("i"),
    note: "Many IIT projects start with a professor, not a form. Pick two or three faculty whose recent work you can talk about, write to each one separately, and keep your marksheet and a no-objection letter from your college ready to send.",
  },
  {
    slug: "nit-internships", group: "type", name: "NIT internships", h1: "NIT internships",
    title: "NIT Internships 2026–27: Winter & Summer Openings by Campus", test: flag("n"),
    note: "NITs usually run internships department by department, so dates and forms differ even within one campus. Check the department page as well as the institute page, and ask whether hostel space is included before you book travel.",
  },
  {
    slug: "iiit-internships", group: "type", name: "IIIT internships", h1: "IIIT internships",
    title: "IIIT Internships 2026–27: AI, CS & Electronics Openings", test: flag("t"),
    note: "IIIT labs lean towards computing and electronics. A short, readable code repository often says more than a long CV, so link to one piece of work you would be happy to be asked about.",
  },
  {
    slug: "government-internships", group: "type", name: "government internships", h1: "Government and PSU internships",
    title: "Government Internships 2026–27: Ministries, PSUs & Labs", test: flag("g"),
    note: "Ministries and public sector units tend to ask for paperwork before anything else: a no-objection certificate on college letterhead, a bonafide certificate and marksheets. Defence and energy sites may add a security check, which takes time.",
  },
  {
    slug: "research-internships", group: "type", name: "research internships", h1: "Research internships",
    title: "Research Internships in India 2026–27: Labs & Fellowships", test: flag("r"),
    note: "Research groups look for curiosity they can work with. Read one recent paper from the group, then write three sentences on what you would try next. That does more than listing every course you have taken.",
  },
  {
    slug: "remote-internships", group: "type", name: "remote internships", h1: "Remote internships",
    title: "Remote Internships in India 2026–27: Work From Home Roles", test: (x) => x.mode === "Remote",
    note: "Before you accept a remote role, ask who you will report to, how often you will speak, and what you will have finished by the end. Never pay a fee to be given an internship.",
  },
  {
    slug: "paid-internships", group: "type", name: "paid internships", h1: "Paid internships",
    title: "Paid Internships in India 2026–27, With Stated Stipends", test: (x) => x.pay > 0,
    note: "Every listing here states a figure in rupees. Where a range is given, the lower end is the safer number to plan around until you have an offer letter.",
  },
];

const FIELD_COPY: Record<string, [string, string, string]> = {
  "Software & Web": ["Software internships", "Software Internships 2026–27: Web, Mobile, Cloud & QA", "Teams hiring for software roles usually look for one project they can open and run. Put its link at the top of your CV and be ready to explain a decision you would now make differently."],
  "AI/ML": ["AI and machine learning internships", "AI & ML Internships 2026–27: Startups, Labs & Companies", "Show that you can judge a model, not only train one. A notebook that compares a simple baseline with your approach, and says honestly where it fails, stands out."],
  "Data Science": ["Data science and analytics internships", "Data Science Internships 2026–27: Analyst & Data Roles", "SQL and clear charts come up in most of these roles. Practise turning a messy public dataset into three findings a manager could act on."],
  "Hardware & Core": ["Core engineering internships", "Core Engineering Internships 2026–27: Mech, EE, VLSI", "Plants, labs and depots often need you on site for the full period. Check the reporting address, safety gear and accommodation before you say yes."],
  "Finance & Product": ["Finance, product and operations internships", "Finance, Product & HR Internships 2026–27 in India", "These roles reward clear writing. A one-page note on a product or company you follow can carry more weight than another certificate."],
  "Design, Marketing & Media": ["Design, marketing and media internships", "Design & Marketing Internships 2026–27: UI/UX, SEO, Content", "Lead with a portfolio of three strong pieces, each with a line on the problem and your part in it. Three good ones beat ten average ones."],
  "Policy & Govt": ["Law and policy internships", "Law & Policy Internships 2026–27: Courts, Ministries, NGOs", "Most of these ask for a statement of purpose or a writing sample. Choose one narrow question you care about, and cite your sources properly."],
  "Research & Science": ["Science internships", "Science Internships 2026–27: Biology, Physics & Chemistry", "Lab places are limited by bench space, so early and specific emails do better than broad ones. Mention the techniques you have actually used."],
};

const FIELD_HUBS: Hub[] = DOMAINS.map((d) => {
  const [h1, title, note] = FIELD_COPY[d.key];
  return { slug: d.slug, group: "field", name: h1.charAt(0).toLowerCase() === "a" ? h1 : h1.charAt(0).toLowerCase() + h1.slice(1), h1, title, note, test: (x) => x.domain === d.key };
});

/** Narrower than a field, for searches that name the job. Matched on the title, so a page never fills up with loose matches. */
const topic = (slug: string, name: string, title: string, rx: RegExp, note: string): Hub => ({
  slug, group: "topic", name, h1: name.charAt(0).toUpperCase() + name.slice(1), title, note, test: (x) => rx.test(x.title),
});
const TOPIC_HUBS: Hub[] = [
  { ...topic("summer-internships", "summer internships", "Summer Internships 2027 in India: Dates, Stipends & Labs", /summer/i,
    "Summer places at research institutes are mostly decided between January and March, months before the work starts. Make a short list in December, ask your referees early, and note which programmes want a letter from your college."), test: (x) => /summer/i.test(`${x.title} ${x.dur}`) },
  topic("hr-internships", "HR internships", "HR Internships 2026–27: Recruiting & People Operations", /human resource|\bHR\b|talent acquisition|recruit|people (operations|partner)|total rewards/i,
    "Most HR internships are recruiting internships. Ask how much of the week is spent calling candidates, and whether you will see anything else, such as payroll, policy or training. Some teams that hire for the United States work at night."),
  topic("marketing-internships", "marketing internships", "Marketing Internships 2026–27: SEO, Social & Growth", /marketing|\bSEO\b|social media|\bgrowth\b/i,
    "Marketing teams like proof more than interest. Run one small thing first, such as a page, a newsletter or a club's Instagram, and bring the numbers, including the ones that didn't work."),
  topic("cyber-security-internships", "cyber security internships", "Cyber Security Internships 2026–27: SOC, Pen Testing", /cyber|security (analyst|research|consult|engineer|intern)|threat|infosec|ethical hack/i,
    "Write-ups of capture-the-flag challenges or a responsibly reported bug count for a lot here. Only test systems you have permission to test. Security desk roles often run in shifts, so ask about nights before you accept."),
  topic("finance-internships", "finance internships", "Finance Internships 2026–27: Accounts, Banking & Trading", /financ|account(s|ing|ant)|audit|bank|investment|equity|trading|treasury|CA industrial/i,
    "Finance covers very different jobs: closing books, checking invoices, valuing companies or watching trades. Read the task list before the title. Excel with lookups and pivot tables is the one skill nearly all of them share."),
  topic("mechanical-engineering-internships", "mechanical engineering internships", "Mechanical Engineering Internships 2026–27: Plants & CAD", /mechanical|\bCAD\b|thermal|automotive|automobile|manufactur|powertrain|vehicle|crane|heavy engineering/i,
    "You will usually be on a shop floor or a site. Ask about shift times, safety shoes and transport, and bring one drawing or model you made yourself and can explain."),
  topic("electronics-vlsi-internships", "electronics and VLSI internships", "Electronics & VLSI Internships 2026–27: Chips, Embedded", /VLSI|embedded|electronic|electrical|firmware|semiconductor|\bchip|circuit|avionics|power (electronics|systems)|\bIoT\b|signal/i,
    "Say which tools you have really used, whether that is Verilog, KiCad, an oscilloscope or a microcontroller board. A working board with a short video beats a list of courses."),
  topic("biotech-internships", "biotech and life science internships", "Biotech Internships 2026–27: Biology, Pharma & Genomics", /bio|life science|genom|pharma|microb|vaccin|clinical|drug|tubercul|cell science/i,
    "Labs plan around long experiments, so a stay of two months or more is far easier to place than four weeks. Name the techniques you have done with your own hands, such as PCR or cell culture, and say how often."),
  topic("ui-ux-design-internships", "UI, UX and design internships", "UI/UX & Design Internships 2026–27: Product, Graphic, 3D", /UI ?\/ ?UX|\bUX\b|product design|graphic|design(er)? intern|animation|3D|video edit|creative/i,
    "Three pieces of work, each with the problem, your part and what changed, are enough. If you are asked for a free test task, keep it short and ask how it will be used."),
  topic("content-writing-internships", "content and writing internships", "Content Writing Internships 2026–27: Technical & Media", /content|writ|editor|journal|copy|communications/i,
    "Send writing that is close to what they publish. For technical writing that means a short guide to something you built. For media it means a piece with a reported fact in it, not only an opinion."),
  topic("product-management-internships", "product management internships", "Product Management Internships 2026–27: PM & Analyst", /product (manage|analyst|intern|specialist|operations|strategy)|associate product/i,
    "Pick a product you use, find one thing that goes wrong, and write a page on what you would change and how you would know it worked. That page is the best answer to most first-round questions."),
  topic("web-development-internships", "web development internships", "Web Development Internships 2026–27: React, Full Stack", /front.?end|back.?end|full.?stack|web (dev|app)|react|\bnode\b/i,
    "Put one site you built online and make sure it loads on a cheap phone. Expect to be asked why you chose the tools you did and what broke along the way."),
  { slug: "apprenticeships-and-trainee-jobs", group: "topic", name: "apprenticeships and trainee jobs", h1: "Apprenticeships and trainee jobs",
    title: "Apprenticeships & Trainee Jobs 2026–27 for Freshers in India", test: (x) => /apprentic|trainee/i.test(x.title),
    note: "These are usually full-time posts for people who have finished a diploma or degree, not something to fit around classes. Ask for the length, the pay and what happens at the end in writing before you join." },
  { slug: "checked-internships", group: "topic", name: "checked internships", h1: "Internships checked on the official page",
    title: "Verified Internships in India 2026–27, Checked at the Source", test: (x) => Boolean(x.ok),
    note: "For these we opened the organisation's own website or job page and read the terms there. Each listing shows the day we did it. Terms can still change afterwards, so read the official page once more before you apply." },
];
const MIN_TOPIC = 8;

const MIN_CITY = 8;
const CITY_HUBS: Hub[] = CITIES.filter((c) => LISTINGS.filter((x) => x.city === c.key).length >= MIN_CITY).map((c) => {
  const alias = c.key === "bangalore" ? "Bangalore" : c.name;
  return {
    slug: `internships-in-${c.key}`, group: "city", name: `internships in ${c.name}`, h1: `Internships in ${c.name}`,
    title: `Internships in ${alias} 2026–27: Paid, Winter & Summer Roles`,
    test: (x) => x.city === c.key,
  };
});

const inState = (x: Lite, code: string) => Boolean(x.at?.split(" ").some((k) => PLACES.get(k)?.state === code));
export const stateListings = (code: string) => LISTINGS.filter((x) => inState(x, code)).sort(byDeadline);

/** A state gets its own page from three listings up. Delhi, Goa, Chandigarh and Sikkim are already city pages. */
const MIN_STATE = 3;
const CITY_PAGE: Record<string, string> = { dl: "internships-in-delhi-ncr", ga: "internships-in-goa", ch: "internships-in-chandigarh", sk: "internships-in-sikkim" };
const STATE_HUBS: Hub[] = STATES.filter((s) => !CITY_HUBS.some((h) => h.slug === CITY_PAGE[s.code]) && stateListings(s.code).length >= MIN_STATE).map((s) => {
  const seen = new Map<string, number>();
  for (const x of stateListings(s.code)) for (const k of x.at!.split(" ")) if (PLACES.get(k)!.state === s.code && !k.startsWith("all-")) seen.set(PLACES.get(k)!.name, (seen.get(PLACES.get(k)!.name) || 0) + 1);
  const towns = [...seen].sort((m, n) => n[1] - m[1]).map(([name]) => name);
  return {
    slug: `internships-in-${s.name.toLowerCase().replace(/[^a-z]+/g, "-")}`, group: "state", name: `internships in ${s.name}`, h1: `Internships in ${s.name}`,
    title: [`Internships in ${s.name} 2026–27: ${towns.slice(0, 2).join(" & ")}`, `Internships in ${s.name} 2026–27`].find((t) => t.length <= 62)!,
    towns, code: s.code, test: (x) => inState(x, s.code),
  };
});
export const STATE_HUB_SLUG = new Map(STATES.map((s) => [s.code, STATE_HUBS.find((h) => h.code === s.code)?.slug ?? CITY_HUBS.find((h) => h.slug === CITY_PAGE[s.code])?.slug]));

export const HUBS: Hub[] = [...TYPE_HUBS, ...FIELD_HUBS, ...TOPIC_HUBS.filter((h) => LISTINGS.filter(h.test).length >= MIN_TOPIC), ...CITY_HUBS, ...STATE_HUBS].filter((h) => LISTINGS.some(h.test));
export const hubListings = (h: Hub) => LISTINGS.filter(h.test).sort(byDeadline);
export const hubCount = (h: Hub) => LISTINGS.filter(h.test).length;

export function median(values: number[]): number {
  if (!values.length) return 0;
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
}

export function tally<T extends string>(items: Lite[], key: (x: Lite) => T): [T, number][] {
  const m = new Map<T, number>();
  for (const x of items) m.set(key(x), (m.get(key(x)) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
