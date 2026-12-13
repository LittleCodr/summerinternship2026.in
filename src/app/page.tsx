"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Hero from "@/components/Hero";
import StatsStrip from "@/components/StatsStrip";
import CategoryExplorer, { type CategoryFilterKey } from "@/components/CategoryExplorer";
import FilterBar from "@/components/FilterBar";
import FilterSidebar, { INITIAL_SIDEBAR_FILTERS } from "@/components/FilterSidebar";
import InternshipCard from "@/components/InternshipCard";
import { useSearchAndFilter } from "@/hooks/useSearchAndFilter";
import { ALL_INTERNSHIPS } from "@/lib/internships";
import { trackFilterChange } from "@/lib/firebase";
import { Snowflake, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE = 12;

function HomeContent() {
  const searchParams = useSearchParams();
  const {
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    sidebarFilters,
    setSidebarFilters,
    activeSidebarCount,
    filteredData,
    resetAll,
  } = useSearchAndFilter(ALL_INTERNSHIPS);

  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL ?filter= or ?q= on initial navigation
  const urlFilter = searchParams.get("filter");
  const urlQuery = searchParams.get("q");
  useEffect(() => {
    if (urlFilter) {
      setActiveFilter(urlFilter);
    }
    if (urlQuery) {
      setSearchQuery(urlQuery);
    }
  }, [urlFilter, urlQuery, setActiveFilter, setSearchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedItems = filteredData.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const scrollToExplorer = () => {
    const el = document.getElementById("explorer");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCategorySelect = (category: CategoryFilterKey) => {
    setActiveFilter(category);
    setCurrentPage(1);
    trackFilterChange(category);
    scrollToExplorer();
  };

  const handleExploreSearch = (query: string, location: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    if (location && location !== "India (All)") {
      setSidebarFilters((prev) => ({ ...prev, location }));
    } else {
      setSidebarFilters((prev) => ({ ...prev, location: "All" }));
    }
  };

  const handleChipSelect = (chip: string) => {
    setCurrentPage(1);
    if (chip === "On-site") {
      setSidebarFilters((prev) => ({ ...prev, workMode: "On-site" }));
    } else if (chip === "Research") {
      setActiveFilter("Research");
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToExplorer();
  };

  return (
    <main className="min-h-screen overflow-x-clip">
      {/* 1. Aurora Winter Hero */}
      <Hero
        onExploreSearch={handleExploreSearch}
        onChipSelect={handleChipSelect}
      />

      {/* 2. Real-Time Database Stats Strip */}
      <StatsStrip />

      {/* 3. Explore by Category (8 Cards) */}
      <CategoryExplorer
        activeCategory={activeFilter}
        onCategorySelect={handleCategorySelect}
      />

      {/* 4. Live Opportunities Marketplace */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20" id="explorer">
        <div className="bg-white/60 backdrop-blur-md border border-[#DCEBFA] rounded-3xl sm:rounded-[32px] p-4 sm:p-8 shadow-[0_18px_50px_-16px_rgba(9,38,75,0.1)]">
          {/* Header & Controls */}
          <div className="space-y-5 pb-6 mb-7 border-b border-[#DCEBFA]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#102D55] tracking-tight">
                  Live Opportunities
                </h2>
                <div className="flex flex-wrap items-center gap-2.5 mt-1.5 text-sm text-[#7188A5] font-medium">
                  <span className="inline-flex items-center gap-1.5 text-[#19B889] font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#19B889]" />
                    Updated in real-time
                  </span>
                  <span>•</span>
                  <span>
                    Showing <strong className="text-[#102D55]">{filteredData.length}</strong> verified opportunities
                    {searchQuery ? ` for "${searchQuery}"` : ""}
                  </span>
                </div>
              </div>

              {(searchQuery || activeFilter !== "All" || activeSidebarCount > 0) && (
                <button
                  type="button"
                  onClick={resetAll}
                  className="self-start sm:self-auto text-xs font-semibold text-[#3986D8] hover:text-[#102D55] underline underline-offset-4"
                >
                  Clear active filters
                </button>
              )}
            </div>

            <FilterBar
              activeFilter={activeFilter}
              onFilterChange={(filter) => {
                setActiveFilter(filter);
                setCurrentPage(1);
                trackFilterChange(filter);
              }}
              sortBy={sortBy}
              onSortChange={(nextSort) => {
                setSortBy(nextSort);
                setCurrentPage(1);
              }}
              activeSidebarCount={activeSidebarCount}
              onOpenMobileFilters={() => setMobileFiltersOpen(true)}
            />
          </div>

          {/* Marketplace Body: Sidebar + Listings Grid */}
          <div className="flex flex-col lg:flex-row gap-7 items-start">
            <FilterSidebar
              appliedFilters={sidebarFilters}
              onApply={(next) => {
                setSidebarFilters(next);
                setCurrentPage(1);
                trackFilterChange(`sidebar_${next.domain}_${next.workMode}`);
              }}
              onClearAll={() => {
                setSidebarFilters(INITIAL_SIDEBAR_FILTERS);
                setActiveFilter("All");
                setSearchQuery("");
                setCurrentPage(1);
              }}
              mobileOpen={mobileFiltersOpen}
              onCloseMobile={() => setMobileFiltersOpen(false)}
            />

            <div className="flex-1 w-full">
              {paginatedItems.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {paginatedItems.map((internship) => (
                      <InternshipCard key={internship.id} internship={internship} />
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <nav
                      aria-label="Opportunity pagination"
                      className="mt-10 pt-6 border-t border-[#DCEBFA] flex flex-wrap items-center justify-between gap-4"
                    >
                      <span className="text-xs font-semibold text-[#7188A5]">
                        Page {safePage} of {totalPages} ({filteredData.length} total)
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safePage === 1}
                          onClick={() => handlePageChange(safePage - 1)}
                          className="px-3 py-2 rounded-xl bg-white border border-[#DCEBFA] text-xs font-semibold text-[#102D55] disabled:opacity-40 hover:border-[#3986D8] inline-flex items-center gap-1"
                        >
                          <ChevronLeft className="w-4 h-4" /> Prev
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter(
                            (p) =>
                              p === 1 ||
                              p === totalPages ||
                              Math.abs(p - safePage) <= 1
                          )
                          .map((p, idx, arr) => {
                            const prev = arr[idx - 1];
                            return (
                              <span key={p} className="inline-flex items-center gap-1.5">
                                {prev && p - prev > 1 && (
                                  <span className="px-1 text-xs text-[#7188A5]">...</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handlePageChange(p)}
                                  aria-current={safePage === p ? "page" : undefined}
                                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                                    safePage === p
                                      ? "frost-pill-btn text-white"
                                      : "bg-white border border-[#DCEBFA] text-[#102D55] hover:border-[#3986D8]"
                                  }`}
                                >
                                  {p}
                                </button>
                              </span>
                            );
                          })}

                        <button
                          type="button"
                          disabled={safePage === totalPages}
                          onClick={() => handlePageChange(safePage + 1)}
                          className="px-3 py-2 rounded-xl bg-white border border-[#DCEBFA] text-xs font-semibold text-[#102D55] disabled:opacity-40 hover:border-[#3986D8] inline-flex items-center gap-1"
                        >
                          Next <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </nav>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-white/80 border border-[#DCEBFA] rounded-3xl p-8">
                  <div className="w-14 h-14 bg-[#EDF5FF] rounded-2xl flex items-center justify-center mb-4">
                    <Snowflake className="w-7 h-7 text-[#3986D8]" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#102D55] mb-2">
                    No matching internships found
                  </h3>
                  <p className="text-sm text-[#7188A5] max-w-md mb-6">
                    No opportunities matched your current combination of search terms and filters. Try broadening your location, domain, or stipend filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="frost-pill-btn px-6 py-2.5 rounded-full text-sm font-semibold"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#EDF5FF]" />}>
      <HomeContent />
    </Suspense>
  );
}
