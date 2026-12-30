import type { Metadata } from "next";
import Legal from "@/components/Legal";
import { pageMeta, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Privacy Policy | Winter Internships 2026", description: "Privacy Policy for Winter Internships 2026 (summerinternship2026.in).", path: "/privacy" });

export default function Privacy() {
  return (
    <Legal title="Privacy" updated="30 December 2026">
      <h2>Overview</h2>
      <p>You can browse every listing without an account. This policy explains what is kept in your browser, what is measured, and which other companies are involved.</p>
      <h2>What stays in your browser</h2>
      <p>Saved internships, application statuses, recently viewed listings and your light or dark setting are stored locally in your browser. They are not sent to us, and clearing your browser data removes them.</p>
      <h2>What we measure</h2>
      <p>We use Google Analytics for Firebase to see how the site is used. It may set cookies and records:</p>
      <ul>
        <li>Search queries and filter use</li>
        <li>Browser type and screen size</li>
        <li>Clicks on Apply, Save and Share</li>
      </ul>
      <h2>Advertising</h2>
      <p>The site loads Google AdSense. Google and its partners may use cookies to show ads based on your visits to this and other sites. You can turn off personalised ads in <a className="link" href="https://myadcenter.google.com" rel="noopener">Google&apos;s My Ad Center</a>.</p>
      <h2>External links</h2>
      <p>Apply buttons open InternshipsHub, and pages there may link on to institutes and employers. We are not responsible for the privacy practices of external websites.</p>
      <h2>Contact</h2>
      <p>Questions about this policy? Email <a className="link" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </Legal>
  );
}
