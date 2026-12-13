"use client";

import { useState, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Search,
  Clock,
  CheckCircle2,
  ArrowRight,
  Snowflake,
} from "lucide-react";
import { RESOURCE_ARTICLES, type ResourceArticle } from "@/lib/resources";

const CATEGORIES: ("All" | ResourceArticle["category"])[] = [
  "All",
  "Resume Preparation",
  "Interview Preparation",
  "Application Guides",
  "Technical Preparation",
  "Career Advice",
];

function ResourcesContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ResourceArticle["category"]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESOURCE_ARTICLES.filter((a) => {
      const catOk = selectedCategory === "All" || a.category === selectedCategory;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [query, selectedCategory]);

  return (
    <main className="min-h-screen pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-gradient-to-br from-[#09264B] to-[#102D55] text-white rounded-[32px] p-8 sm:p-12 mb-10 shadow-xl">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold mb-4">
              <BookOpen className="w-3.5 h-3.5 text-[#DCEBFA]" />
              <span>2026 Preparation Library</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold mb-3">
              Internship Prep <span className="italic text-[#DCEBFA]">Resources</span>
            </h1>
            <p className="text-[#DCEBFA]/85 text-sm sm:text-base leading-relaxed mb-7">
              Actionable blueprints for ATS resumes, IIT/NIT faculty cold-emailing, PSU/Ministry NOCs, DSA/System Design interviews, and open-source fellowships.
            </p>

            <div className="bg-white/95 rounded-2xl p-2 pl-4 flex items-center gap-3 shadow-lg">
              <Search className="w-4 h-4 text-[#7188A5] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prep guides... (e.g. Resume, Cold Email, NOC, DSA)"
                className="w-full bg-transparent text-sm font-medium text-[#102D55] placeholder:text-[#7188A5] outline-none py-1.5"
              />
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                selectedCategory === cat
                  ? "frost-pill-btn border-[#102D55]"
                  : "bg-white border-[#DCEBFA] text-[#7188A5] hover:text-[#102D55]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Resource Cards */}
        <div className="space-y-6">
          {filtered.map((article) => (
            <article
              key={article.slug}
              id={article.slug}
              className="glass-frost rounded-3xl p-6 sm:p-9 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <span className="px-3 py-1 rounded-full bg-[#102D55] text-white text-[11px] font-bold uppercase tracking-wider">
                  {article.category}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7188A5]">
                  <Clock className="w-3.5 h-3.5 text-[#3986D8]" /> {article.readTime}
                </span>
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#102D55] mb-3">
                {article.title}
              </h2>
              <p className="text-sm sm:text-base text-[#7188A5] mb-6 leading-relaxed">
                {article.summary}
              </p>

              {/* Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-7">
                {article.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white/80 border border-[#DCEBFA] text-xs font-semibold text-[#102D55]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#19B889] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {/* Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-[#DCEBFA]">
                {article.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <h3 className="text-sm font-bold text-[#102D55] flex items-center gap-2">
                      <Snowflake className="w-3.5 h-3.5 text-[#3986D8] shrink-0" />
                      {sec.heading}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#102D55]/80 leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="mt-12 bg-gradient-to-r from-[#102D55] to-[#09264B] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl font-bold mb-1">Ready to apply?</h3>
            <p className="text-sm text-[#DCEBFA]/80">
              Put these guides into action across 540 verified 2026 internship opportunities.
            </p>
          </div>
          <Link
            href="/#explorer"
            className="bg-white text-[#102D55] px-6 py-3 rounded-full text-sm font-bold inline-flex items-center gap-2 hover:bg-[#EDF5FF] shrink-0"
          >
            Browse Opportunities <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function ResourcesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#EDF5FF]" />}>
      <ResourcesContent />
    </Suspense>
  );
}
