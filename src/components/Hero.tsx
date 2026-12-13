"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Sparkles,
  Snowflake,
  ChevronDown,
} from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import internshipsData from "@/data/internships.json";
import { type Internship } from "@/hooks/useSearchAndFilter";
import Link from "next/link";
import { trackSearch } from "@/lib/firebase";
import { ButtonSnowCap } from "./SnowCap";

const HUB_LOCATIONS = [
  "India Hub",
  "Remote",
  "Bangalore",
  "New Delhi",
  "Hyderabad",
  "Mumbai",
];

export default function Hero({
  onExploreSearch,
}: {
  onExploreSearch?: (query: string, location?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedHub, setSelectedHub] = useState("India Hub");
  const [isHubOpen, setIsHubOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length <= 1 && selectedHub === "India Hub") return [];
    return (internshipsData as Internship[])
      .filter((i) => {
        const matchesQuery =
          trimmed.length <= 1 ||
          i.title.toLowerCase().includes(trimmed) ||
          i.organization.toLowerCase().includes(trimmed) ||
          (i.tags || []).some((t) => t.toLowerCase().includes(trimmed));

        const matchesHub =
          selectedHub === "India Hub" ||
          i.location.toLowerCase().includes(selectedHub.toLowerCase()) ||
          (selectedHub === "Remote" && i.workMode === "Remote");

        return matchesQuery && matchesHub;
      })
      .slice(0, 5);
  }, [query, selectedHub]);

  useEffect(() => {
    if (query.trim().length > 1) {
      const timer = setTimeout(() => {
        trackSearch(query.trim(), results.length);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [query, results.length]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
      if (hubRef.current && !hubRef.current.contains(event.target as Node)) {
        setIsHubOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsFocused(false);
    if (onExploreSearch) {
      onExploreSearch(query, selectedHub);
    }
    const explorer = document.getElementById("explorer");
    if (explorer) {
      explorer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative pt-32 sm:pt-36 pb-10 sm:pb-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center relative">
        {/* Live Signal Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/75 backdrop-blur-md border border-white/95 mb-6 shadow-[0_6px_22px_rgba(20,51,90,0.08)]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
          <Snowflake className="w-3.5 h-3.5 text-[#3B76B8]" />
          <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#1D3B60]">
            640+ Verified High-Signal Listings Live
          </span>
        </motion.div>

        {/* Display Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif font-bold text-5xl sm:text-6xl md:text-[74px] text-[#132F54] mb-5 tracking-[-0.02em] leading-[1.03] max-w-4xl drop-shadow-[0_2px_16px_rgba(255,255,255,0.65)]"
        >
          Land Your <br />
          Dream <span className="italic text-gradient pr-1">Intent.</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="text-base sm:text-lg md:text-[19px] text-[#284468] max-w-xl mb-10 font-medium leading-relaxed"
        >
          The premier discovery engine for IIT, NIT, and elite corporate internships for the 2026 cycle.
        </motion.p>

        {/* Frosted Search Pill */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="w-full max-w-[740px] relative z-30"
          ref={searchRef}
        >
          <form
            onSubmit={handleSubmit}
            className="glass-frost rounded-3xl sm:rounded-full p-2 sm:pl-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 transition-all hover:shadow-[0_28px_70px_-14px_rgba(19,47,84,0.2)]"
          >
            <div className="flex-1 flex items-center px-3 sm:px-0 gap-3">
              <Search className="w-4 h-4 text-[#4B6A8E] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                placeholder="Ask for an internship... (e.g. Google SDE)"
                aria-label="Search internships"
                className="w-full bg-transparent border-none outline-none text-[14px] sm:text-[15px] font-medium text-[#132F54] placeholder:text-[#5B7696] py-2.5"
              />
            </div>

            <div className="hidden sm:block h-7 w-px bg-[#14335A]/12 mx-3" />

            {/* Location Hub Selector */}
            <div className="relative" ref={hubRef}>
              <button
                type="button"
                onClick={() => setIsHubOpen((prev) => !prev)}
                aria-expanded={isHubOpen}
                className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 px-3 sm:px-3 py-2 text-[14px] font-semibold text-[#1E3B60] hover:text-[#0E2440] rounded-full hover:bg-white/50 transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#355E91]" />
                  <span>{selectedHub}</span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#527298] transition-transform duration-200 ${
                    isHubOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {isHubOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full right-0 mt-3 w-44 glass-frost rounded-2xl p-1.5 z-50 text-left shadow-xl"
                  >
                    {HUB_LOCATIONS.map((hub) => (
                      <button
                        key={hub}
                        type="button"
                        onClick={() => {
                          setSelectedHub(hub);
                          setIsHubOpen(false);
                          setIsFocused(true);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                          selectedHub === hub
                            ? "bg-[#14335A] text-white"
                            : "text-[#18375D] hover:bg-[#14335A]/10"
                        }`}
                      >
                        {hub}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              className="relative frost-pill-btn rounded-full px-7 py-3 text-[14px] sm:text-[15px] font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 sm:ml-2"
            >
              <ButtonSnowCap />
              <span>Explore</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Live Search Results Dropdown */}
          <AnimatePresence>
            {isFocused && results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.98 }}
                transition={{ duration: 0.18 }}
                className="absolute top-full left-0 right-0 mt-4 p-4 sm:p-5 glass-frost rounded-3xl shadow-2xl z-[100] text-left overflow-hidden"
              >
                <div className="flex items-center justify-between px-3 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#3B5E86]">
                    Top Discovery Signals
                  </span>
                  <Sparkles className="w-4 h-4 text-[#3B76B8]" />
                </div>
                <div className="space-y-1.5">
                  {results.map((result) => (
                    <Link
                      key={result.id}
                      href={`/internships/${result.id}`}
                      className="flex items-center gap-4 p-3.5 hover:bg-white/80 rounded-2xl transition-all group border border-transparent hover:border-white"
                      onClick={() => setIsFocused(false)}
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#14335A]/10 text-[#14335A] flex items-center justify-center group-hover:bg-[#14335A] group-hover:text-white transition-all shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm sm:text-base font-bold text-[#132F54] truncate">
                          {result.title}
                        </div>
                        <div className="text-xs text-[#4A688A] font-medium truncate">
                          {result.organization} • {result.location}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#4A688A] group-hover:text-[#132F54] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
