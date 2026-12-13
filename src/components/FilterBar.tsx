"use client";

import { motion } from "framer-motion";

const filters = ["All", "IIT", "NIT", "IIIT", "Corporate", "Govt", "Remote"];

interface FilterBarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export default function FilterBar({ activeFilter, onFilterChange }: FilterBarProps) {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto p-1.5 rounded-full glass-frost no-scrollbar max-w-full"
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
            className="relative px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer"
          >
            {isActive && (
              <motion.div
                layoutId="activeFilter"
                className="absolute inset-0 frost-pill-btn rounded-full"
                transition={{ type: "spring", bounce: 0.18, duration: 0.45 }}
              />
            )}
            <span
              className={`relative z-10 transition-colors ${
                isActive ? "text-white" : "text-[#355276] hover:text-[#132F54]"
              }`}
            >
              {filter}
            </span>
          </button>
        );
      })}
    </div>
  );
}
