import type { Metadata } from "next";
import { Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | Winter Internships 2026",
  description: "Privacy Policy for Winter Internships 2026 (summerinternship2026.in).",
  alternates: { canonical: "https://summerinternship2026.in/privacy" },
};

export default function Privacy() {
  const lastUpdated = "December 13, 2026";

  return (
    <main className="min-h-screen pt-32 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="glass-frost rounded-[32px] p-8 md:p-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] mb-6">
            <Shield className="w-4 h-4 text-[#3986D8]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#102D55]">Legal</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#102D55] mb-2">
            Privacy Policy
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#7188A5] mb-12">
            Updated {lastUpdated}
          </p>

          <div className="space-y-10 text-[#102D55]/85 text-sm sm:text-base leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">1. Overview</h2>
              <p>
                At Winter Internships 2026 (summerinternship2026.in), your privacy is our priority. This policy outlines how we handle information when you use our discovery platform. We collect minimal telemetry to improve search relevance and performance.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">2. Information Collection</h2>
              <p>
                No account is required to browse internship listings. Saved opportunities, application statuses, and local profile preferences are stored locally in your browser. Aggregate analytics may track:
              </p>
              <ul className="list-disc ml-6 mt-3 space-y-1.5">
                <li>Search queries and category filter usage</li>
                <li>Browser type and device viewport for responsiveness</li>
                <li>Application link click metrics</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">3. External Links</h2>
              <p>
                Our platform links to official institute portals and verified application pages. We are not responsible for the privacy practices of external websites.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">4. Local Storage & Cookies</h2>
              <p>
                We use local browser storage and essential cookies to retain saved opportunities, recently viewed listings, and alert preferences.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">5. Contact Us</h2>
              <p>
                Questions about this Privacy Policy? Contact{" "}
                <a href="mailto:support@summerinternship2026.in" className="text-[#3986D8] font-bold underline">
                  support@summerinternship2026.in
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
