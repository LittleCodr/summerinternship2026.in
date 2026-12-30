import type { Metadata } from "next";
import OrgIndex from "@/components/OrgIndex";
import { ORGS } from "@/lib/orgs";
import { pageMeta } from "@/lib/site";

const orgs = ORGS.filter((o) => o.kind === "company");
export const metadata: Metadata = pageMeta({
  title: "Companies Hiring Interns in India 2026–27: A to Z List",
  description: `All ${orgs.length} companies, public sector units and ministries with open internships for 2026–27. See roles, stipends and deadlines for each one.`,
  path: "/companies",
});
export default function Companies() {
  return <OrgIndex h1="Companies" path="/companies" noun="companies" orgs={orgs} lead="Companies, public sector units and ministries taking interns for 2026–27." />;
}
