import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Terms & Conditions | Winter Internships 2026", description: "Terms and Conditions for using Winter Internships 2026.", path: "/terms" });

export default function Terms() {
  return (
    <Legal title="Terms" updated="30 December 2026">
      <h2>Acceptance of terms</h2>
      <p>By accessing summerinternship2026.in, you agree to comply with and be bound by these Terms and Conditions.</p>
      <h2>Use of service</h2>
      <p>Listings, stipends, deadlines, and eligibility requirements are compiled for informational discovery and remain subject to change by the respective institutes and employers.</p>
      <h2>Accounts and reminders</h2>
      <p>Keep your password to yourself. Reminder emails are a help, not a promise: an email can be late or land in spam, and organisers can change dates, so check the official page.</p>
      <h2>No placement guarantee</h2>
      <p>Winter Internships 2026 facilitates discovery and does not guarantee shortlisting or selection in any internship program.</p>
      <h2>Intellectual property</h2>
      <p>All curated guides, interface design, and platform code belong to Winter Internships 2026. Unauthorized automated scraping is prohibited.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by and construed in accordance with the laws of India.</p>
    </Legal>
  );
}
