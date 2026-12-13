import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = {
  title: "Disclaimer | Winter Internships 2026",
  description: "Information accuracy and external links disclaimer for Winter Internships 2026.",
  alternates: { canonical: "https://summerinternship2026.in/disclaimer" },
};

export default function Disclaimer() {
  const lastUpdated = "December 13, 2026";

  return (
    <main className="min-h-screen pt-32 pb-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="glass-frost rounded-[32px] p-8 md:p-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] mb-6">
            <AlertTriangle className="w-4 h-4 text-[#3986D8]" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#102D55]">Legal</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#102D55] mb-2">
            Disclaimer
          </h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#7188A5] mb-12">
            Last Updated: {lastUpdated}
          </p>

          <div className="space-y-10 text-[#102D55]/85 text-sm sm:text-base leading-relaxed">
            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">1. Information Accuracy</h2>
              <p>
                All internship information on summerinternship2026.in is published in good faith for educational and career discovery. Always verify final deadlines and terms on the official host portal.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">2. External Links</h2>
              <p>
                Links directing to external university or company career portals are outside our direct operational control. We do not charge students any fee to apply for any listing.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-[#102D55] mb-3">3. Use at Your Own Risk</h2>
              <p>
                Reliance on any third-party listing or schedule on this site is solely at your own discretion. We recommend never paying deposits or registration fees to unverified recruiters.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
