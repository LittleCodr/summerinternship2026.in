import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import SavedList from "./SavedList";

export const metadata: Metadata = pageMeta({ title: "Saved Internships", description: "Internships you've saved, sorted by deadline.", path: "/saved", noindex: true });

export default function Saved() {
  return <main id="main" className="wrap page"><SavedList /></main>;
}
