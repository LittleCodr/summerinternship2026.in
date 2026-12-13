import type { Metadata } from "next";
import { Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions | Winter Internships 2026",
  description: "Terms and Conditions for using Winter Internships 2026.",
  alternates: { canonical: "https://summerinternship2026.in/terms" },
};

export default function Terms() {
  const lastUpdated = "December 13, 2026";

  return (
    <main className="min-h-screen pt-32 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="glass-frost rounded-[32px] p-8 md:p-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] mb-6">
            <Scale className="w-4 h-4 text-[#3986D8]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#102D55]">Legal</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#102D55] mb-2">
            Terms & Conditions
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#7188A5] mb-12">
            Last Updated: {lastUpdated}
          </p>

          <div className="space-y-10 text-[#102D55]/85 text-sm sm:text-base leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">1. Acceptance of Terms</h2>
              <p>
                By accessing summerinternship2026.in, you agree to comply with and be bound by these Terms and Conditions.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">2. Use of Service</h2>
              <p>
                Listings, stipends, deadlines, and eligibility requirements are compiled for informational discovery and remain subject to change by the respective institutes and employers.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">3. No Placement Guarantee</h2>
              <p>
                Winter Internships 2026 facilitates discovery and does not guarantee shortlisting or selection in any internship program.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">4. Intellectual Property</h2>
              <p>
                All curated guides, interface design, and platform code belong to Winter Internships 2026. Unauthorized automated scraping is prohibited.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">5. Governing Law</h2>
              <p>
                These terms are governed by and construed in accordance with the laws of India.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
