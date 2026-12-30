import type { Metadata } from "next";
import { byDeadline, LISTINGS } from "@/lib/catalog";
import { domainHue } from "@/lib/listing";
import { pageMeta } from "@/lib/site";
import ListPage, { summarise } from "./ListPage";

/** The six campaign pages. One component, so a fix lands on all of them. */
const PAGES = {
  zoho: { org: "Zoho", href: "/companies/zoho", about: "Zoho makes business software, from email and accounting to customer support, and runs much of its engineering from Chennai and Tenkasi." },
  zerodha: { org: "Zerodha", href: "/companies/zerodha", about: "Zerodha is a Bengaluru stockbroker known for running with a small engineering team, so people who can work on their own do well there." },
  "ather-energy": { org: "Ather Energy", href: "/companies/ather-energy", about: "Ather designs and builds electric scooters and a fast-charging network. Design work is based in Bengaluru and the factory is in Hosur." },
  postman: { org: "Postman", href: "/companies/postman", about: "Postman makes the tool many developers use to build and test APIs. Knowing the product well before you apply is an easy head start." },
  skyroot: { org: "Skyroot Aerospace", href: "/companies/skyroot-aerospace", about: "Skyroot builds launch vehicles in Hyderabad. In 2022 its Vikram-S became the first privately built Indian rocket to reach space." },
  accenture: { org: "Accenture", href: "/companies/accenture", about: "Accenture is a consulting and technology services firm with large offices in Bengaluru, Hyderabad, Pune, Chennai and Gurugram." },
} as const;
export type WinterKey = keyof typeof PAGES;

const itemsFor = (org: string) => LISTINGS.filter((x) => x.org === org && x.id.includes("winter")).sort(byDeadline);

export function winterMeta(key: WinterKey): Metadata {
  const { org } = PAGES[key];
  return pageMeta({ title: `${org} Winter Internships 2026–27: Roles & Stipends`, description: `${summarise(itemsFor(org), `winter internships at ${org}`)} Compare roles, eligibility and deadlines.`, path: `/${key}-winter-internships` });
}

export default function CompanyWinter({ k }: { k: WinterKey }) {
  const { org, href, about } = PAGES[k];
  const items = itemsFor(org);
  return (
    <ListPage
      path={`/${k}-winter-internships`} h1={`${org} winter internships`} lead={summarise(items, "winter internships")} items={items} seed={`winter-${k}`} hue={domainHue(items[0].domain)}
      crumbs={[{ name: "Home", href: "/" }, { name: "Companies", href: "/companies" }, { name: org, href }]}
      note={`${about} Confirm each opening on ${org}'s own careers page before you apply.`} noteTitle={`About ${org}`} showOrgs={false}
      related={[{ name: `Everything at ${org}`, href }, ...Object.entries(PAGES).filter(([o]) => o !== k).map(([o, p]) => ({ name: `${p.org} winter internships`, href: `/${o}-winter-internships` }))]}
    />
  );
}
