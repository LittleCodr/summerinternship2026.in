"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Search, Command, X, Building2, ArrowRight, Snowflake } from "lucide-react";
import { useState, useEffect, useRef, useMemo } from "react";
import internshipsData from "@/data/internships.json";
import { Internship } from "@/hooks/useSearchAndFilter";
import Link from "next/link";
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

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    if (query.trim().length <= 1) return [];
    return (internshipsData as Internship[])
      .filter(
        (i) =>
          (i.title || "").toLowerCase().includes(query.toLowerCase()) ||
          (i.organization || "").toLowerCase().includes(query.toLowerCase()) ||
          (i.tags || []).some((t) =>
            t.toLowerCase().includes(query.toLowerCase())
          )
      )
      .slice(0, 8);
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
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[14vh] px-4 md:px-0"
          role="dialog"
          aria-modal="true"
          aria-label="Quick internship search"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#0F2747]/45 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-2xl glass-frost rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-4 p-6 border-b border-[#14335A]/10 bg-white/50">
              <Search className="w-5 h-5 text-[#3B5E86]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search across 640+ elite internships..."
                className="flex-1 bg-transparent border-none outline-none text-lg font-semibold text-[#132F54] placeholder:text-[#5B7696]"
              />
              <div className="hidden md:flex items-center gap-1 px-2 py-1 bg-white/80 rounded-lg border border-white text-[10px] font-bold tracking-wider text-[#3B5E86] shadow-sm">
                <Command className="w-3 h-3" /> K
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close search"
                className="p-2 hover:bg-[#14335A]/10 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-[#3B5E86]" />
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-4">
              {results.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#4A688A]">
                    Top Matches
                  </div>
                  {results.map((result) => (
                    <Link
                      key={result.id}
                      href={`/internships/${result.id}`}
                      onClick={handleClose}
                      className="flex items-center gap-4 p-3.5 hover:bg-white/80 rounded-2xl transition-all group"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#14335A]/10 text-[#14335A] flex items-center justify-center group-hover:bg-[#14335A] group-hover:text-white transition-all shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-[#132F54] text-base truncate">
                          {result.title}
                        </div>
                        <div className="text-xs text-[#4A688A] font-medium truncate">
                          {result.organization} • {result.location}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#4A688A] opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all shrink-0" />
                    </Link>
                  ))}
                </div>
              ) : query.length > 1 ? (
                <div className="py-16 text-center">
                  <Snowflake className="w-8 h-8 text-[#3B76B8] mx-auto mb-3" />
                  <div className="font-serif text-xl font-bold text-[#132F54] mb-1">
                    No signals found
                  </div>
                  <div className="text-sm text-[#4A688A]">
                    Try searching for &quot;IIT&quot;, &quot;IOCL&quot; or &quot;Remote&quot;
                  </div>
                </div>
              ) : (
                <div className="p-3 space-y-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#4A688A] px-2">
                    Trending Explorations
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      "IIT Winter Internships",
                      "Google STEP 2026",
                      "Krutrim Indic LLM",
                      "Remote Dev Roles",
                    ].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setQuery(val.split(" ")[0])}
                        className="p-3.5 text-left bg-white/60 hover:bg-white/90 rounded-2xl border border-white transition-all font-semibold text-[#18375D] text-sm"
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-[#14335A] text-sky-100/70 text-[10px] font-bold uppercase tracking-widest flex justify-between items-center">
              <div className="flex gap-4">
                <span>Type to filter</span>
                <span>Click to open</span>
              </div>
              <div>
                <span>Esc Close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
