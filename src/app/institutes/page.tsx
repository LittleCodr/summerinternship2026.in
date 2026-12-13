"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, Landmark, MapPin, ArrowRight, Snowflake, BadgeCheck } from "lucide-react";
import { getInstitutes } from "@/lib/internships";

function InstitutesContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [typeFilter, setTypeFilter] = useState("All");

  const institutes = useMemo(() => getInstitutes(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return institutes.filter((inst) => {
      const matchesQ =
        !q ||
        inst.name.toLowerCase().includes(q) ||
        inst.location.toLowerCase().includes(q) ||
        inst.subType.toLowerCase().includes(q);
      const matchesType =
        typeFilter === "All" ||
        (typeFilter === "IIT" && inst.subType.includes("IIT")) ||
        (typeFilter === "NIT" && inst.subType === "NIT") ||
        (typeFilter === "IIIT" && inst.subType === "IIIT") ||
        (typeFilter === "Labs" && inst.subType === "National Research Lab");
      return matchesQ && matchesType;
    });
  }, [institutes, query, typeFilter]);

  return (
    <main className="min-h-screen pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-[#09264B] to-[#102D55] text-white rounded-[32px] p-8 sm:p-12 mb-10 relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold mb-4">
              <Snowflake className="w-3.5 h-3.5 text-[#DCEBFA]" />
              <span>{institutes.length} Verified Academic & Research Institutes</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-3">
              Institute <span className="italic text-[#DCEBFA]">Directory</span>
            </h1>
            <p className="text-[#DCEBFA]/85 text-sm sm:text-base leading-relaxed mb-7">
              Browse IITs, NITs, IIITs, IISERs, and premier Indian national research laboratories offering verified 2026 internships and fellowships.
            </p>

            {/* Search Input */}
            <div className="bg-white/95 rounded-2xl p-2 pl-4 flex items-center gap-3 shadow-lg">
              <Search className="w-4 h-4 text-[#7188A5] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search institutes... (e.g. IIT Bombay, NIT Trichy, JNCASR)"
                className="w-full bg-transparent text-sm font-medium text-[#102D55] placeholder:text-[#7188A5] outline-none py-1.5"
              />
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {["All", "IIT", "NIT", "IIIT", "Labs"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                  typeFilter === t
                    ? "frost-pill-btn border-[#102D55]"
                    : "bg-white border-[#DCEBFA] text-[#7188A5] hover:text-[#102D55]"
                }`}
              >
                {t === "Labs" ? "National Research Labs" : t}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-[#7188A5]">
            Showing {filtered.length} institutes
          </span>
        </div>

        {/* Institute Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((inst) => {
            const initials = inst.name
              .split(/[\s\-()]+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase())
              .join("");

            return (
              <Link
                key={inst.slug}
                href={`/institutes/${inst.slug}`}
                className="group glass-frost rounded-3xl p-6 hover:border-[#3986D8] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#102D55] to-[#3986D8] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] text-[11px] font-bold text-[#102D55]">
                      {inst.subType}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mb-1.5">
                    <h2 className="text-lg font-bold text-[#102D55] group-hover:text-[#3986D8] transition-colors">
                      {inst.name}
                    </h2>
                    <BadgeCheck className="w-4 h-4 text-[#19B889] shrink-0" />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#7188A5] font-medium mb-4">
                    <MapPin className="w-3.5 h-3.5 text-[#3986D8] shrink-0" />
                    <span className="truncate">{inst.location}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DCEBFA] flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#102D55]">
                    <Landmark className="w-3.5 h-3.5 text-[#3986D8]" />
                    {inst.count} active {inst.count === 1 ? "listing" : "listings"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#3986D8] group-hover:translate-x-1 transition-transform">
                    View Profile <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default function InstitutesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#EDF5FF]" />}>
      <InstitutesContent />
    </Suspense>
  );
}
