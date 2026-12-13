"use client";

import { motion } from "framer-motion";
import {
  GraduationCap,
  Landmark,
  Code2,
  Briefcase,
  Globe,
  Shield,
  Snowflake,
  ArrowRight,
} from "lucide-react";
import { CardSnowCap } from "./SnowCap";

const categories = [
  {
    id: "IIT",
    name: "IIT Internships",
    icon: GraduationCap,
    count: "120+",
    snowCap: true,
    icicles: true,
  },
  {
    id: "NIT",
    name: "NIT Internships",
    icon: Landmark,
    count: "240+",
    snowCap: false,
    icicles: false,
  },
  {
    id: "IIIT",
    name: "IIIT Internships",
    icon: Code2,
    count: "80+",
    snowCap: true,
    icicles: false,
  },
  {
    id: "Corporate",
    name: "Corporate Roles",
    icon: Briefcase,
    count: "150+",
    snowCap: true,
    icicles: false,
  },
  {
    id: "Remote",
    name: "Remote",
    icon: Globe,
    count: "40+",
    snowCap: false,
    icicles: false,
  },
  {
    id: "Govt",
    name: "Govt Roles",
    icon: Shield,
    count: "50+",
    snowCap: false,
    icicles: false,
  },
];

export default function CategoryExplorer({
  onCategorySelect,
}: {
  onCategorySelect?: (category: string) => void;
}) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16" id="institutes">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Snowflake className="w-5 h-5 text-[#183B66]" />
            <h2 className="text-xl sm:text-2xl font-bold text-[#132F54] tracking-tight">
              Explore Categories
            </h2>
          </div>
          <p className="text-sm text-[#355276] font-medium">
            Curated opportunities grouped by institution and type.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCategorySelect?.("All")}
          className="self-start sm:self-auto text-sm font-semibold text-[#183B66] hover:text-[#0E2440] flex items-center gap-1.5 group transition-colors"
        >
          <span>View all</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        {categories.map((category, index) => (
          <motion.button
            key={category.id}
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.04 }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onCategorySelect?.(category.id)}
            className="relative rounded-2xl bg-white/58 hover:bg-white/82 backdrop-blur-xl border border-white/90 px-4 py-5 shadow-[0_12px_32px_-8px_rgba(19,47,84,0.12)] hover:shadow-[0_18px_40px_-8px_rgba(19,47,84,0.18)] transition-all cursor-pointer group flex flex-col items-center text-center"
          >
            {category.snowCap && <CardSnowCap showIcicles={category.icicles} />}
            <div className="w-11 h-11 rounded-xl bg-white/75 border border-white flex items-center justify-center mb-3.5 shadow-[0_4px_12px_rgba(20,51,90,0.06)] group-hover:scale-105 transition-transform">
              <category.icon className="w-5 h-5 text-[#183B66]" strokeWidth={1.9} />
            </div>
            <h3 className="text-[13px] sm:text-sm font-bold text-[#132F54] mb-1 leading-tight">
              {category.name}
            </h3>
            <span className="text-xs font-medium text-[#4D6C8E]">
              {category.count} listings
            </span>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
