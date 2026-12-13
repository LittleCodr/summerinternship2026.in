"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Landmark,
  Building2,
  Code2,
  Briefcase,
  Laptop,
  Shield,
  FlaskConical,
  Snowflake,
  ArrowRight,
} from "lucide-react";
import { getPlatformStats } from "@/lib/internships";

export type CategoryFilterKey =
  | "All"
  | "IIT"
  | "NIT"
  | "IIIT"
  | "Corporate"
  | "Remote"
  | "Government"
  | "Research"
  | "Winter";

export default function CategoryExplorer({
  activeCategory,
  onCategorySelect,
}: {
  activeCategory?: string;
  onCategorySelect?: (category: CategoryFilterKey) => void;
}) {
  const stats = useMemo(() => getPlatformStats(), []);

  const categories: {
    id: CategoryFilterKey;
    name: string;
    count: number;
    icon: typeof Landmark;
  }[] = [
    { id: "IIT", name: "IIT Internships", count: stats.iit, icon: Landmark },
    { id: "NIT", name: "NIT Internships", count: stats.nit, icon: Building2 },
    { id: "IIIT", name: "IIIT Internships", count: stats.iiit, icon: Code2 },
    { id: "Corporate", name: "Corporate Roles", count: stats.corporate, icon: Briefcase },
    { id: "Remote", name: "Remote Internships", count: stats.remote, icon: Laptop },
    { id: "Government", name: "Govt. Roles", count: stats.govt, icon: Shield },
    { id: "Research", name: "Research Internships", count: stats.research, icon: FlaskConical },
    { id: "Winter", name: "Winter Programs", count: stats.winter, icon: Snowflake },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16" id="institutes">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#102D55] tracking-tight mb-1.5">
            Explore by Category
          </h2>
          <p className="text-sm sm:text-base text-[#7188A5] font-medium">
            Find internships that match your interest, domain, and career goals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCategorySelect?.("All")}
          className="self-start sm:self-auto text-sm font-semibold text-[#102D55] hover:text-[#3986D8] flex items-center gap-1.5 group transition-colors"
        >
          <span>View All Categories</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat, idx) => {
          const isSelected = activeCategory === cat.id;
          return (
            <motion.button
              key={cat.id}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onCategorySelect?.(cat.id)}
              className={`group rounded-2xl p-5 flex items-center justify-between gap-3 text-left transition-all border ${
                isSelected
                  ? "bg-gradient-to-br from-[#1B4A88] to-[#09264B] text-white border-[#3986D8] shadow-[0_14px_34px_-8px_rgba(9,38,75,0.45)]"
                  : "bg-white/80 hover:bg-gradient-to-br hover:from-[#1B4A88] hover:to-[#09264B] text-[#102D55] hover:text-white border-[#DCEBFA] hover:border-[#3986D8] shadow-[0_8px_24px_-8px_rgba(9,38,75,0.08)]"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-white/15 text-white"
                      : "bg-[#EDF5FF] text-[#102D55] group-hover:bg-white/15 group-hover:text-white"
                  }`}
                >
                  <cat.icon className="w-5 h-5" strokeWidth={1.85} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm sm:text-[15px] font-bold truncate">{cat.name}</div>
                  <div
                    className={`text-xs font-medium ${
                      isSelected
                        ? "text-[#DCEBFA]/85"
                        : "text-[#7188A5] group-hover:text-[#DCEBFA]/85"
                    }`}
                  >
                    {cat.count} listings
                  </div>
                </div>
              </div>
              <ArrowRight
                className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1 ${
                  isSelected ? "text-white" : "text-[#7188A5] group-hover:text-white"
                }`}
              />
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
