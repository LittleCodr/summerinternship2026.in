import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Disclaimer | Winter Internships 2026", description: "Information accuracy and external links disclaimer for Winter Internships 2026.", path: "/disclaimer" });

export default function Disclaimer() {
  return (
    <Legal title="Disclaimer" updated="13 December 2026">
      <h2>Information accuracy</h2>
      <p>All internship information on summerinternship2026.in is published in good faith for educational and career discovery. Always verify final deadlines and terms on the official host portal.</p>
      <h2>External links</h2>
      <p>Links directing to external university or company career portals are outside our direct operational control. We do not charge students any fee to apply for any listing.</p>
      <h2>Use at your own risk</h2>
      <p>Reliance on any third-party listing or schedule on this site is solely at your own discretion. We recommend never paying deposits or registration fees to unverified recruiters.</p>
    </Legal>
  );
}
