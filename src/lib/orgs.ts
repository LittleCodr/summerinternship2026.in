import { getAllOrganizations, type OrganizationSummary } from "./internships";
import { byDeadline, toLite } from "./catalog";
import { domainHue } from "./listing";
import type { Org } from "@/components/home/Directory";

export const isLeadOrg = (o: OrganizationSummary) => o.internships.every((i) => i.isSearchLead);
export const ORGS = getAllOrganizations().filter((o) => !isLeadOrg(o));

export function toOrg(o: OrganizationSummary): Org {
  const x = o.internships.map(toLite).sort((a, b) => b.pay - a.pay || byDeadline(a, b))[0];
  return { href: `/${o.kind === "institute" ? "institutes" : "companies"}/${o.slug}`, name: o.name, n: o.count, hue: domainHue(x.domain), img: x.img, role: x.title, pay: x.stipend, loc: x.loc };
}
