import type { Metadata } from "next";
import OrgIndex from "@/components/OrgIndex";
import { ORGS } from "@/lib/orgs";
import { pageMeta } from "@/lib/site";

const orgs = ORGS.filter((o) => o.kind === "institute");
export const metadata: Metadata = pageMeta({
  title: "IIT, NIT, IIIT & Research Lab Internships 2026–27: All Institutes",
  description: `All ${orgs.length} IITs, NITs, IIITs and national labs with open internships for 2026–27. See research projects, stipends and deadlines for each one.`,
  path: "/institutes",
});
export default function Institutes() {
  return <OrgIndex h1="Institutes" path="/institutes" noun="institutes" orgs={orgs} lead="IITs, NITs, IIITs and national labs taking interns for 2026–27." />;
}
