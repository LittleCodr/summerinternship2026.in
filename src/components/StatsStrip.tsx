"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { Zap, Landmark, Layers, ShieldCheck } from "lucide-react";
import { getPlatformStats } from "@/lib/internships";

export default function StatsStrip() {
  const stats = useMemo(() => getPlatformStats(), []);

  const cards = [
    {
      value: `${stats.total}`,
      label: "Verified Internships",
      icon: Zap,
    },
    {
      value: `${stats.iit}`,
      label: "IIT Listings",
      icon: Landmark,
    },
    {
      value: `${stats.nit}`,
      label: "NIT Listings",
      icon: Layers,
    },
    {
      value: `${stats.uniqueOrganizations}`,
      label: "Top Institutes & Companies",
      icon: ShieldCheck,
    },
  ];

  return (
    <section
      aria-label="Platform statistics"
      className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative z-20 mb-14"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {cards.map((card, idx) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
            whileHover={{ y: -4 }}
            className="glass-frost rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 flex items-center gap-3 sm:gap-4 transition-all"
          >
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#EDF5FF] border border-[#DCEBFA] flex items-center justify-center text-[#102D55] shrink-0">
              <card.icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#3986D8]" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <div className="text-xl sm:text-3xl font-extrabold text-[#102D55] tracking-tight leading-none mb-1">
                {card.value}
              </div>
              <div className="text-[11px] sm:text-sm font-medium text-[#7188A5] leading-snug line-clamp-2">
                {card.label}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
