"use client";

import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Snowflake,
  ChevronDown,
  Briefcase,
  Landmark,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ALL_INTERNSHIPS,
  getInstitutes,
  getCompanies,
  getPlatformStats,
} from "@/lib/internships";
import { RESOURCE_ARTICLES } from "@/lib/resources";
import { trackSearch } from "@/lib/firebase";
import Snowfall from "./Snowfall";

type SearchTab = "Internships" | "Institutes" | "Companies" | "Resources";

const LOCATION_OPTIONS = [
  "India (All)",
  "Remote",
  "Delhi",
  "Mumbai",
  "Bangalore",
  "Jaipur",
  "Noida",
  "Gurugram",
  "Lucknow",
  "Ahmedabad",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
];

const POPULAR_CHIPS = [
  "AI/ML",
  "SDE",
  "Data Science",
  "Research",
  "On-site",
  "Summer 2026",
  "Winter 2026",
];

export default function Hero({
  onExploreSearch,
  onChipSelect,
}: {
  onExploreSearch?: (query: string, location: string) => void;
  onChipSelect?: (chip: string) => void;
}) {
  const router = useRouter();
  const stats = useMemo(() => getPlatformStats(), []);
  const institutes = useMemo(() => getInstitutes(), []);
  const companies = useMemo(() => getCompanies(), []);

  const [activeTab, setActiveTab] = useState<SearchTab>("Internships");
  const [query, setQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("India (All)");
  const [isLocOpen, setIsLocOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const heroContainerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const locRef = useRef<HTMLDivElement>(null);

  // Subtle background parallax on scroll
  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  const liveMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length <= 1 && selectedLocation === "India (All)") return [];

    if (activeTab === "Internships") {
      return ALL_INTERNSHIPS.filter((i) => {
        const qMatch =
          q.length <= 1 ||
          i.title.toLowerCase().includes(q) ||
          i.organization.toLowerCase().includes(q) ||
          (i.tags || []).some((t) => t.toLowerCase().includes(q));
        const locMatch =
          selectedLocation === "India (All)" ||
          i.location.toLowerCase().includes(selectedLocation.toLowerCase()) ||
          (selectedLocation === "Remote" && i.normalizedWorkMode === "Remote");
        return qMatch && locMatch;
      })
        .slice(0, 5)
        .map((i) => ({
          id: i.id,
          title: i.title,
          subtitle: `${i.organization} • ${i.location}`,
          href: `/internships/${i.id}`,
        }));
    }

    if (activeTab === "Institutes") {
      return institutes
        .filter(
          (inst) =>
            (q.length <= 1 || inst.name.toLowerCase().includes(q)) &&
            (selectedLocation === "India (All)" ||
              inst.location.toLowerCase().includes(selectedLocation.toLowerCase()))
        )
        .slice(0, 5)
        .map((inst) => ({
          id: inst.slug,
          title: inst.name,
          subtitle: `${inst.subType} • ${inst.count} listings`,
          href: `/institutes/${inst.slug}`,
        }));
    }

    if (activeTab === "Companies") {
      return companies
        .filter(
          (comp) =>
            (q.length <= 1 || comp.name.toLowerCase().includes(q)) &&
            (selectedLocation === "India (All)" ||
              comp.location.toLowerCase().includes(selectedLocation.toLowerCase()))
        )
        .slice(0, 5)
        .map((comp) => ({
          id: comp.slug,
          title: comp.name,
          subtitle: `${comp.subType} • ${comp.count} listings`,
          href: `/companies/${comp.slug}`,
        }));
    }

    return RESOURCE_ARTICLES.filter(
      (res) =>
        q.length <= 1 ||
        res.title.toLowerCase().includes(q) ||
        res.category.toLowerCase().includes(q)
    )
      .slice(0, 5)
      .map((res) => ({
        id: res.slug,
        title: res.title,
        subtitle: `${res.category} • ${res.readTime}`,
        href: `/resources#${res.slug}`,
      }));
  }, [activeTab, query, selectedLocation, institutes, companies]);

  useEffect(() => {
    if (query.trim().length > 1) {
      const timer = setTimeout(() => {
        trackSearch(`${activeTab}:${query.trim()}`, liveMatches.length);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [query, activeTab, liveMatches.length]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
      if (locRef.current && !locRef.current.contains(e.target as Node)) {
        setIsLocOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsFocused(false);
    const trimmed = query.trim();

    if (activeTab === "Institutes") {
      router.push(trimmed ? `/institutes?q=${encodeURIComponent(trimmed)}` : "/institutes");
      return;
    }
    if (activeTab === "Companies") {
      router.push(trimmed ? `/companies?q=${encodeURIComponent(trimmed)}` : "/companies");
      return;
    }
    if (activeTab === "Resources") {
      router.push(trimmed ? `/resources?q=${encodeURIComponent(trimmed)}` : "/resources");
      return;
    }

    onExploreSearch?.(trimmed, selectedLocation);
    const explorer = document.getElementById("explorer");
    if (explorer) {
      explorer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleChipClick = (chip: string) => {
    setActiveTab("Internships");
    setIsFocused(false);
    if (chip === "On-site") {
      setQuery("");
      onChipSelect?.("On-site");
    } else if (chip === "Research") {
      setQuery("");
      onChipSelect?.("Research");
    } else if (chip === "Summer 2026") {
      setQuery("Summer");
      onExploreSearch?.("Summer", selectedLocation);
    } else if (chip === "Winter 2026") {
      setQuery("Winter");
      onExploreSearch?.("Winter", selectedLocation);
    } else {
      setQuery(chip);
      onExploreSearch?.(chip, selectedLocation);
    }

    const explorer = document.getElementById("explorer");
    if (explorer) {
      explorer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const tabs: { id: SearchTab; icon: typeof Briefcase }[] = [
    { id: "Internships", icon: Briefcase },
    { id: "Institutes", icon: Landmark },
    { id: "Companies", icon: Building2 },
    { id: "Resources", icon: BookOpen },
  ];

  return (
    <section ref={heroContainerRef} className="relative overflow-hidden pt-28 sm:pt-36 pb-16 sm:pb-20">
      {/* Parallax Aurora Winter Night Background */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY }}
        className="absolute inset-0 -top-12 -bottom-12 bg-cover bg-center bg-no-repeat"
      >
        <div
          className="w-full h-full bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/winter-aurora.jpg')" }}
        />
      </motion.div>

      {/* Atmospheric contrast overlay for crisp white text */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#09264B]/70 via-[#09264B]/35 to-[#EDF5FF]/90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#EDF5FF] via-[#EDF5FF]/75 to-transparent"
      />

      {/* Restrained Hero Snowfall */}
      <Snowfall />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        {/* Live Signal Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#09264B]/75 backdrop-blur-md border border-white/20 mb-7 shadow-lg"
        >
          <Snowflake className="w-3.5 h-3.5 text-[#DCEBFA]" />
          <span className="text-xs font-semibold text-[#F8FBFF] tracking-wide">
            {stats.total} Verified High-Signal Listings Live
          </span>
          <span className="w-2 h-2 rounded-full bg-[#19B889] shadow-[0_0_8px_#19B889]" />
        </motion.div>

        {/* Main Editorial Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="font-serif font-bold text-[40px] sm:text-6xl md:text-[72px] text-white tracking-tight leading-[1.05] mb-4 sm:mb-5 drop-shadow-[0_6px_24px_rgba(9,38,75,0.5)]"
        >
          Land Your <br />
          Dream <span className="italic text-aurora-italic pr-1">Internship</span>
        </motion.h1>

        {/* Supporting Text */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="text-sm sm:text-base md:text-lg text-[#DCEBFA] max-w-2xl mx-auto mb-10 font-medium leading-relaxed drop-shadow"
        >
          The premier discovery engine for IIT, NIT, and elite corporate internships for the 2026 cycle — curated, verified, and updated daily.
        </motion.p>

        {/* Frosted-Glass Advanced Search Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="max-w-4xl mx-auto relative"
          ref={searchRef}
        >
          <div className="glass-hero-panel rounded-[28px] sm:rounded-[32px] p-4 sm:p-6">
            {/* Search Tabs */}
            <div
              className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-4"
              role="tablist"
              aria-label="Search scope"
            >
              {tabs.map(({ id, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveTab(id);
                      setIsFocused(true);
                    }}
                    className={`flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-white text-[#102D55] shadow-md"
                        : "text-[#102D55]/85 hover:bg-white/45"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>{id}</span>
                  </button>
                );
              })}
            </div>

            {/* Search Input + Location Selector + Primary CTA */}
            <form
              onSubmit={handleSubmit}
              className="bg-white/95 rounded-2xl sm:rounded-full p-2 sm:pl-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 shadow-lg border border-white"
            >
              <div className="flex-1 flex items-center gap-3 px-2 sm:px-0">
                <Search className="w-4 h-4 text-[#7188A5] shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  placeholder="Search internships, companies, roles... (e.g. Google SDE, AI/ML)"
                  aria-label="Search internships, companies, roles"
                  className="w-full bg-transparent border-none outline-none text-sm sm:text-[15px] font-medium text-[#102D55] placeholder:text-[#7188A5] py-2"
                />
              </div>

              <div className="hidden sm:block h-6 w-px bg-[#DCEBFA] mx-3" />

              {/* Location Dropdown */}
              <div className="relative" ref={locRef}>
                <button
                  type="button"
                  onClick={() => setIsLocOpen((prev) => !prev)}
                  aria-expanded={isLocOpen}
                  className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 px-3 py-2 text-sm font-semibold text-[#102D55] hover:bg-[#EDF5FF] rounded-full transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#3986D8]" />
                    <span>{selectedLocation}</span>
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#7188A5] transition-transform duration-200 ${
                      isLocOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isLocOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-full sm:w-48 bg-white rounded-2xl border border-[#DCEBFA] p-1.5 shadow-2xl z-50 text-left"
                    >
                      {LOCATION_OPTIONS.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => {
                            setSelectedLocation(loc);
                            setIsLocOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                            selectedLocation === loc
                              ? "bg-[#102D55] text-white"
                              : "text-[#102D55] hover:bg-[#EDF5FF]"
                          }`}
                        >
                          {loc}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="submit"
                className="frost-pill-btn rounded-xl sm:rounded-full px-7 py-3 text-sm font-semibold flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-[0.98] sm:ml-2 shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Popular Search Chips */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
              <span className="text-xs font-semibold text-[#102D55]/75 mr-1">
                Popular:
              </span>
              {POPULAR_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleChipClick(chip)}
                  className="px-3 py-1 rounded-full bg-white/70 hover:bg-white border border-white text-xs font-semibold text-[#102D55] transition-all shadow-sm hover:-translate-y-0.5"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Live Contextual Search Dropdown */}
          <AnimatePresence>
            {isFocused && liveMatches.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute top-full left-0 right-0 mt-3 p-4 bg-white/95 backdrop-blur-xl border border-[#DCEBFA] rounded-3xl shadow-2xl z-50 text-left"
              >
                <div className="flex items-center justify-between px-3 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#7188A5]">
                    Top {activeTab} Matches
                  </span>
                  <Sparkles className="w-4 h-4 text-[#3986D8]" />
                </div>
                <div className="space-y-1">
                  {liveMatches.map((m) => (
                    <Link
                      key={m.id}
                      href={m.href}
                      onClick={() => setIsFocused(false)}
                      className="flex items-center justify-between gap-4 p-3 rounded-2xl hover:bg-[#EDF5FF] transition-colors group"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#102D55] truncate group-hover:text-[#3986D8]">
                          {m.title}
                        </div>
                        <div className="text-xs text-[#7188A5] truncate">{m.subtitle}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#7188A5] group-hover:text-[#102D55] shrink-0" />
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
