"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Search, Command, X, Building2, ArrowRight, Snowflake } from "lucide-react";
import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { ALL_INTERNSHIPS, getPlatformStats } from "@/lib/internships";
import { trackSearch } from "@/lib/firebase";

export default function SearchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const stats = useMemo(() => getPlatformStats(), []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    if (query.trim().length <= 1) return [];
    const q = query.toLowerCase();
    return ALL_INTERNSHIPS.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.organization.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        (i.tags || []).some((t) => t.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [query]);

  useEffect(() => {
    if (query.trim().length > 1) {
      const timer = setTimeout(() => {
        trackSearch(query.trim(), results.length);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [query, results.length]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[220] flex items-start justify-center pt-[14vh] px-4 md:px-0"
          role="dialog"
          aria-modal="true"
          aria-label="Quick internship search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#09264B]/60 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.16 }}
            className="relative w-full max-w-2xl glass-frost rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 p-5 border-b border-[#DCEBFA] bg-white/75">
              <Search className="w-5 h-5 text-[#3986D8]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search across ${stats.total} verified internships...`}
                className="flex-1 bg-transparent border-none outline-none text-base sm:text-lg font-semibold text-[#102D55] placeholder:text-[#7188A5]"
              />
              <div className="hidden md:flex items-center gap-1 px-2 py-1 bg-[#EDF5FF] rounded-lg border border-[#DCEBFA] text-[10px] font-bold text-[#102D55]">
                <Command className="w-3 h-3" /> K
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close search"
                className="p-2 hover:bg-[#EDF5FF] rounded-xl text-[#7188A5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-4">
              {results.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#7188A5]">
                    Top Matches
                  </div>
                  {results.map((result) => (
                    <Link
                      key={result.id}
                      href={`/internships/${result.id}`}
                      onClick={handleClose}
                      className="flex items-center gap-3.5 p-3 hover:bg-white rounded-2xl transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#EDF5FF] text-[#102D55] flex items-center justify-center group-hover:bg-[#102D55] group-hover:text-white transition-colors shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-[#102D55] text-sm sm:text-base truncate">
                          {result.title}
                        </div>
                        <div className="text-xs text-[#7188A5] truncate">
                          {result.organization} • {result.location} • {result.stipend}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#7188A5] group-hover:text-[#3986D8] shrink-0" />
                    </Link>
                  ))}
                </div>
              ) : query.length > 1 ? (
                <div className="py-14 text-center">
                  <Snowflake className="w-8 h-8 text-[#3986D8] mx-auto mb-3" />
                  <div className="font-serif text-xl font-bold text-[#102D55] mb-1">
                    No matching opportunities
                  </div>
                  <div className="text-sm text-[#7188A5]">
                    Try &quot;IIT&quot;, &quot;IOCL&quot;, &quot;Krutrim&quot;, or &quot;Remote&quot;
                  </div>
                </div>
              ) : (
                <div className="p-2 space-y-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#7188A5] px-2">
                    Popular Searches
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      "IIT Winter Internships",
                      "Google STEP 2026",
                      "Krutrim Indic LLM",
                      "IOCL Industrial Training",
                    ].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setQuery(val.split(" ")[0])}
                        className="p-3 text-left bg-white/80 hover:bg-white rounded-2xl border border-[#DCEBFA] font-semibold text-[#102D55] text-sm"
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-[#09264B] text-[#DCEBFA]/75 text-[10px] font-bold uppercase tracking-widest flex justify-between items-center">
              <span>Live Search across {stats.total} listings</span>
              <span>Esc Close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
