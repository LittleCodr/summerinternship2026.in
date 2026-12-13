"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  Bookmark,
  History,
  CheckCircle2,
  Trash2,
  ArrowUpRight,
  Snowflake,
  Settings,
} from "lucide-react";
import { ALL_INTERNSHIPS } from "@/lib/internships";
import { useUserExperience, type ApplicationStatus } from "@/components/UserExperienceProvider";

export default function SavedWorkspacePage() {
  const {
    savedIds,
    recentlyViewedIds,
    appliedMap,
    toggleSave,
    markApplied,
    profile,
    setIsProfileModalOpen,
  } = useUserExperience();

  const byId = useMemo(
    () => new Map(ALL_INTERNSHIPS.map((item) => [item.id, item])),
    []
  );

  const savedItems = savedIds
    .map((id) => byId.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const recentItems = recentlyViewedIds
    .map((id) => byId.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const trackedIds = Object.keys(appliedMap);

  return (
    <main className="min-h-screen pt-28 pb-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="bg-gradient-to-br from-[#09264B] to-[#102D55] text-white rounded-[32px] p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold mb-3">
              <Snowflake className="w-3.5 h-3.5 text-[#DCEBFA]" />
              <span>Personal Application Workspace</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold mb-2">
              Saved & <span className="italic text-[#DCEBFA]">Tracked Roles</span>
            </h1>
            <p className="text-sm text-[#DCEBFA]/80">
              {profile.name ? `Signed in locally as ${profile.name}` : "Manage bookmarked opportunities, application statuses, and alert preferences."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="self-start md:self-auto px-5 py-3 rounded-2xl bg-white text-[#102D55] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#EDF5FF]"
          >
            <Settings className="w-4 h-4" /> Profile & Alert Settings
          </button>
        </div>

        {/* Saved Internships */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl font-bold text-[#102D55] flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#3986D8]" /> Saved Opportunities ({savedItems.length})
            </h2>
            <Link href="/#explorer" className="text-xs font-semibold text-[#3986D8] hover:underline">
              Explore more →
            </Link>
          </div>

          {savedItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {savedItems.map((item) => {
                const status = appliedMap[item.id] || "Saved";
                return (
                  <div
                    key={item.id}
                    className="glass-frost rounded-3xl p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <span className="text-xs font-bold text-[#3986D8] uppercase tracking-wider">
                          {item.organization}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSave(item.id, item.title)}
                          aria-label="Remove bookmark"
                          className="p-1.5 rounded-lg text-[#7188A5] hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <Link href={`/internships/${item.id}`}>
                        <h3 className="text-lg font-bold text-[#102D55] hover:text-[#3986D8] mb-2">
                          {item.title}
                        </h3>
                      </Link>
                      <div className="text-xs text-[#7188A5] font-medium">
                        {item.location} • {item.stipend} • By {item.deadline}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#DCEBFA] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        {(["Saved", "Applied", "Interviewing"] as ApplicationStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => markApplied(item.id, st, item.title)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                              status === st
                                ? "bg-[#19B889] text-white border-[#19B889]"
                                : "bg-white text-[#7188A5] border-[#DCEBFA] hover:border-[#3986D8]"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <a
                        href={item.applyUrl || `https://internshipshub.in/internships/${item.hubSlug || ""}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="frost-pill-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                      >
                        Apply <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-frost rounded-3xl p-10 text-center">
              <p className="text-sm text-[#7188A5] mb-4">
                You haven&apos;t bookmarked any opportunities yet. Click the bookmark icon on any internship card to save it here.
              </p>
              <Link href="/#explorer" className="frost-pill-btn px-5 py-2.5 rounded-full text-xs font-semibold inline-block">
                Browse Live Opportunities
              </Link>
            </div>
          )}
        </section>

        {/* Application Status Summary */}
        {trackedIds.length > 0 && (
          <section className="glass-frost rounded-3xl p-6 sm:p-8">
            <h2 className="font-serif text-xl font-bold text-[#102D55] flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-[#19B889]" /> Application Tracker ({trackedIds.length})
            </h2>
            <div className="divide-y divide-[#DCEBFA]">
              {trackedIds.map((id) => {
                const item = byId.get(id);
                if (!item) return null;
                return (
                  <div key={id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <Link href={`/internships/${item.id}`} className="text-sm font-bold text-[#102D55] hover:text-[#3986D8]">
                        {item.title}
                      </Link>
                      <div className="text-xs text-[#7188A5]">
                        {item.organization} • Deadline {item.deadline}
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#19B889]/15 text-[#19B889] text-xs font-bold">
                      {appliedMap[id]}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        <section>
          <h2 className="font-serif text-2xl font-bold text-[#102D55] flex items-center gap-2 mb-5">
            <History className="w-5 h-5 text-[#3986D8]" /> Recently Viewed ({recentItems.length})
          </h2>
          {recentItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/internships/${item.id}`}
                  className="glass-frost rounded-2xl p-4 hover:border-[#3986D8] transition-all"
                >
                  <div className="text-[11px] font-bold text-[#3986D8] uppercase mb-1">
                    {item.organization}
                  </div>
                  <div className="text-sm font-bold text-[#102D55] line-clamp-1 mb-1">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#7188A5]">
                    {item.location} • {item.stipend}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#7188A5]">
              Opportunities you view will appear here automatically for quick comparison.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
