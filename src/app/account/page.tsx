import type { Metadata } from "next";
import { HUBS } from "@/lib/hubs";
import { cityName } from "@/lib/cities";
import { pageMeta } from "@/lib/site";
import Account from "./Account";

export const metadata: Metadata = pageMeta({ title: "Your Account", description: "Your profile, saved internships and deadline reminders.", path: "/account", noindex: true });

export default function AccountPage() {
  const cities = HUBS.filter((h) => h.group === "city").map((h) => { const key = h.slug.replace("internships-in-", ""); return { key, name: cityName(key) }; });
  return <main id="main" className="wrap page"><Account cities={cities} /></main>;
}
