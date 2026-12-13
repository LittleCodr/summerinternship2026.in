"use client";

import { motion } from "framer-motion";
import { ArrowUpDown, SlidersHorizontal } from "lucide-react";

const filters = ["All", "IIT", "NIT", "IIIT", "Corporate", "Remote", "Government"];

export type SortOption =
  | "latest"
  | "deadline"
  | "stipend"
  | "relevant";

interface FilterBarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  activeSidebarCount?: number;
  onOpenMobileFilters?: () => void;
}

export default function FilterBar({
  activeFilter,
  onFilterChange,
  sortBy,
  onSortChange,
  activeSidebarCount = 0,
  onOpenMobileFilters,
}: FilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Interactive Category Tabs */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto p-1.5 rounded-full bg-white/85 border border-[#DCEBFA] shadow-sm no-scrollbar max-w-full"
        role="tablist"
        aria-label="Filter opportunities by category"
      >
        {filters.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(filter)}
              className="relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer"
            >
              {isActive && (
                <motion.div
                  layoutId="activeFilter"
                  className="absolute inset-0 frost-pill-btn rounded-full"
                  transition={{ type: "spring", bounce: 0.18, duration: 0.4 }}
                />
              )}
              <span
                className={`relative z-10 transition-colors ${
                  isActive ? "text-white" : "text-[#7188A5] hover:text-[#102D55]"
                }`}
              >
                {filter}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Controls: Mobile Filters + Sorting Dropdown */}
      <div className="flex items-center gap-2.5 self-start md:self-auto shrink-0">
        {onOpenMobileFilters && (
          <button
            type="button"
            onClick={onOpenMobileFilters}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#DCEBFA] text-xs font-semibold text-[#102D55] shadow-sm hover:border-[#3986D8]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#3986D8]" />
            <span>Filters</span>
            {activeSidebarCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#102D55] text-white text-[10px]">
                {activeSidebarCount}
              </span>
            )}
          </button>
        )}

        <div className="relative flex items-center bg-white/90 border border-[#DCEBFA] rounded-full px-3.5 py-2 shadow-sm">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#3986D8] mr-2 shrink-0" />
          <label htmlFor="sort-select" className="sr-only">
            Sort opportunities
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="bg-transparent text-xs sm:text-sm font-semibold text-[#102D55] outline-none cursor-pointer pr-1"
          >
            <option value="latest">Latest First</option>
            <option value="deadline">Deadline Approaching</option>
            <option value="stipend">Highest Stipend</option>
            <option value="relevant">Most Relevant</option>
          </select>
        </div>
      </div>
    </div>
  );
}
