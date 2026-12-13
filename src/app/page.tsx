"use client";

import Hero from "@/components/Hero";
import CategoryExplorer from "@/components/CategoryExplorer";
import FilterBar from "@/components/FilterBar";
import InternshipCard from "@/components/InternshipCard";
import { useSearchAndFilter } from "@/hooks/useSearchAndFilter";
import internshipsData from "@/data/internships.json";
import { type Internship } from "@/hooks/useSearchAndFilter";
import { motion, AnimatePresence } from "framer-motion";
import { trackFilterChange } from "@/lib/firebase";
import { Snowflake } from "lucide-react";

export default function Home() {
  const {
    activeFilter,
    setActiveFilter,
    filteredData,
    searchQuery,
    setSearchQuery,
  } = useSearchAndFilter(internshipsData as Internship[]);

  const handleCategorySelect = (category: string) => {
    setActiveFilter(category);
    trackFilterChange(category);
    const explorer = document.getElementById("explorer");
    if (explorer) {
      explorer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleExploreSearch = (query: string, location?: string) => {
    if (location === "Remote") {
      setActiveFilter("Remote");
      setSearchQuery(query);
    } else if (location && location !== "India Hub") {
      setSearchQuery(query.trim() ? `${query} ${location}` : location);
    } else {
      setSearchQuery(query);
    }
  };

  return (
    <main className="min-h-screen">
      {/* Scenic Alpine Winter Hero + Category Canvas */}
      <div className="relative overflow-hidden">
        {/* Background Image */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-[1.01]"
          style={{ backgroundImage: "url('/images/winter-landscape.jpg')" }}
        />
        {/* Soft central atmospheric mist so dark serif typography stays crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_38%,rgba(241,247,254,0.82)_0%,rgba(232,243,252,0.45)_55%,rgba(220,236,248,0.18)_100%)]"
        />
        {/* Seamless icy fade at the bottom into the listings section */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#E8F1FA] via-[#E8F1FA]/65 to-transparent"
        />

        <div className="relative z-10">
          <Hero onExploreSearch={handleExploreSearch} />
          <CategoryExplorer onCategorySelect={handleCategorySelect} />
        </div>
      </div>

      {/* Live Opportunities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14" id="explorer">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Snowflake className="w-5 h-5 text-[#1E5696]" />
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#132F54] tracking-tight">
                Live Opportunities
              </h2>
            </div>
            <p className="text-[#456384] text-sm sm:text-base font-medium">
              Showing {filteredData.length} curated listings for 2026
              {searchQuery ? ` matching "${searchQuery}"` : ""}
            </p>
          </div>

          <FilterBar
            activeFilter={activeFilter}
            onFilterChange={(filter) => {
              setActiveFilter(filter);
              trackFilterChange(filter);
            }}
          />
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredData.map((internship) => (
              <InternshipCard key={internship.id} internship={internship} />
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredData.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center glass-frost rounded-3xl mt-6 p-10"
          >
            <div className="w-16 h-16 bg-[#EBF3FB] rounded-full flex items-center justify-center mb-4">
              <Snowflake className="w-7 h-7 text-[#1E5696]" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#132F54] mb-2">
              No matching internships
            </h3>
            <p className="text-[#456384]">
              Try adjusting your filters or search terms.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("All");
                setSearchQuery("");
              }}
              className="mt-6 frost-pill-btn px-6 py-2.5 rounded-full text-sm font-semibold"
            >
              Clear all filters
            </button>
          </motion.div>
        )}
      </section>
    </main>
  );
}
