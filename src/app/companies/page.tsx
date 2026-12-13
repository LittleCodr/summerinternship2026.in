"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, Building2, MapPin, ArrowRight, Snowflake, BadgeCheck } from "lucide-react";
import { getCompanies } from "@/lib/internships";

function CompaniesContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQ);
  const [typeFilter, setTypeFilter] = useState("All");

  const companies = useMemo(() => getCompanies(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return companies.filter((comp) => {
      const matchesQ =
        !q ||
        comp.name.toLowerCase().includes(q) ||
        comp.location.toLowerCase().includes(q) ||
        comp.subType.toLowerCase().includes(q);
      const matchesType =
        typeFilter === "All" ||
        (typeFilter === "Corporate" && comp.subType === "Enterprise & Tech") ||
        (typeFilter === "Govt" && comp.subType.includes("PSU"));
      return matchesQ && matchesType;
    });
  }, [companies, query, typeFilter]);

  return (
    <main className="min-h-screen pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-[#09264B] to-[#102D55] text-white rounded-[32px] p-8 sm:p-12 mb-10 shadow-xl">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold mb-4">
              <Snowflake className="w-3.5 h-3.5 text-[#DCEBFA]" />
              <span>{companies.length} Verified Companies, Startups, PSUs & Ministries</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-3">
              Company & PSU <span className="italic text-[#DCEBFA]">Directory</span>
            </h1>
            <p className="text-[#DCEBFA]/85 text-sm sm:text-base leading-relaxed mb-7">
              Discover Tier-1 technology companies, Indian AI unicorns, SpaceTech pioneers, Central Ministries, and Maharatna PSUs hiring for 2026.
            </p>

            <div className="bg-white/95 rounded-2xl p-2 pl-4 flex items-center gap-3 shadow-lg">
              <Search className="w-4 h-4 text-[#7188A5] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search companies or PSUs... (e.g. Google, Zerodha, Krutrim, IOCL)"
                className="w-full bg-transparent text-sm font-medium text-[#102D55] placeholder:text-[#7188A5] outline-none py-1.5"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "All", label: "All Employers" },
              { id: "Corporate", label: "Corporate & Tech" },
              { id: "Govt", label: "Ministries & PSUs" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                  typeFilter === t.id
                    ? "frost-pill-btn border-[#102D55]"
                    : "bg-white border-[#DCEBFA] text-[#7188A5] hover:text-[#102D55]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-[#7188A5]">
            Showing {filtered.length} organizations
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((comp) => {
            const initials = comp.name
              .split(/[\s\-()]+/)
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase())
              .join("");

            return (
              <Link
                key={comp.slug}
                href={`/companies/${comp.slug}`}
                className="group glass-frost rounded-3xl p-6 hover:border-[#3986D8] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#102D55] to-[#3986D8] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] text-[11px] font-bold text-[#102D55]">
                      {comp.subType}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mb-1.5">
                    <h2 className="text-lg font-bold text-[#102D55] group-hover:text-[#3986D8] transition-colors">
                      {comp.name}
                    </h2>
                    <BadgeCheck className="w-4 h-4 text-[#19B889] shrink-0" />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#7188A5] font-medium mb-4">
                    <MapPin className="w-3.5 h-3.5 text-[#3986D8] shrink-0" />
                    <span className="truncate">{comp.location}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DCEBFA] flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#102D55]">
                    <Building2 className="w-3.5 h-3.5 text-[#3986D8]" />
                    {comp.count} open {comp.count === 1 ? "role" : "roles"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#3986D8] group-hover:translate-x-1 transition-transform">
                    View Roles <ArrowRight className="w-3.5 h-3.5" />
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

export default function CompaniesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#EDF5FF]" />}>
      <CompaniesContent />
    </Suspense>
  );
}
