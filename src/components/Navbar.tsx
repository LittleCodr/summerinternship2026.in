"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  ChevronDown,
  Snowflake,
  Bell,
  Bookmark,
  User,
  Menu,
  X,
  Home as HomeIcon,
  Compass,
  Building2,
  BookOpen,
  Info,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SearchModal from "./SearchModal";
import { useUserExperience } from "./UserExperienceProvider";

type DropdownKey = "explore" | "institutes" | "resources" | "about" | null;

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const {
    savedIds,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    profile,
    setIsProfileModalOpen,
  } = useUserExperience();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpenDropdown(null);
        setIsNotifOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navMenus: Record<
    Exclude<DropdownKey, null>,
    { label: string; items: { name: string; href: string; desc?: string }[] }
  > = {
    explore: {
      label: "Explore",
      items: [
        { name: "All Live Opportunities", href: "/#explorer", desc: "Browse & filter all 540+ listings" },
        { name: "Company & PSU Directory", href: "/companies", desc: "Explore 268+ employers & PSUs" },
        { name: "Remote Internships", href: "/?filter=Remote#explorer", desc: "Work-from-anywhere internships" },
        { name: "Government & Ministry Roles", href: "/?filter=Government#explorer", desc: "DEA, CERT-In, RBI, DRDO & more" },
      ],
    },
    institutes: {
      label: "Institutes",
      items: [
        { name: "All Institutes Directory", href: "/institutes", desc: "IITs, NITs, IIITs & National Labs" },
        { name: "IIT Internships", href: "/?filter=IIT#explorer", desc: "Summer & Winter research fellowships" },
        { name: "NIT Internships", href: "/?filter=NIT#explorer", desc: "Technical & URI programs" },
        { name: "IIIT & Research Labs", href: "/?filter=IIIT#explorer", desc: "AI, CS & autonomous centers" },
      ],
    },
    resources: {
      label: "Resources",
      items: [
        { name: "All Prep Guides", href: "/resources", desc: "Complete 2026 preparation library" },
        { name: "ATS Resume Blueprint", href: "/resources#ats-resume-blueprint-2026", desc: "1-page engineering & research layout" },
        { name: "Cold-Emailing Professors", href: "/resources#cold-emailing-iit-nit-professors", desc: "IIT/NIT faculty outreach guide" },
        { name: "PSU & Ministry NOC Checklist", href: "/resources#noc-and-psu-ministry-documentation", desc: "Mandatory documents & verification" },
      ],
    },
    about: {
      label: "About",
      items: [
        { name: "About Us", href: "/about" },
        { name: "Contact Us", href: "/contact" },
        { name: "Privacy Policy", href: "/privacy" },
        { name: "Terms & Conditions", href: "/terms" },
        { name: "Disclaimer", href: "/disclaimer" },
      ],
    },
  };

  const capsuleStyle =
    scrolled || !isHome
      ? "bg-[#09264B]/92 backdrop-blur-2xl border-white/20 shadow-[0_18px_50px_-10px_rgba(9,38,75,0.52)]"
      : "bg-[#09264B]/60 backdrop-blur-xl border-white/20 shadow-[0_14px_40px_-10px_rgba(9,38,75,0.35)]";

  return (
    <>
      {/* Floating Sticky Capsule Navbar */}
      <header
        ref={navRef}
        className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-[150] w-[95%] max-w-6xl"
      >
        <div
          className={`rounded-full border px-2.5 sm:px-4 py-2 flex items-center justify-between gap-2 transition-all duration-300 ${capsuleStyle}`}
        >
          {/* Left Branding */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 text-white group shrink-0 pl-0.5"
            aria-label="Winter Internships 2026 Home"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/12 border border-white/25 flex items-center justify-center group-hover:bg-white/20 transition-colors shrink-0">
              <Snowflake className="w-4 h-4 sm:w-5 sm:h-5 text-[#DCEBFA] transition-transform duration-500 group-hover:rotate-45" />
            </div>
            <div className="leading-tight">
              <div className="font-serif font-bold text-xs sm:text-base tracking-tight text-white whitespace-nowrap">
                Winter Internships
              </div>
              <div className="text-[9px] sm:text-[10px] font-semibold tracking-[0.28em] text-[#DCEBFA]/75 uppercase">
                2026
              </div>
            </div>
          </Link>

          {/* Center Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            <Link
              href="/"
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs xl:text-sm font-medium transition-all ${
                pathname === "/"
                  ? "bg-white/16 border border-white/25 text-white shadow-sm"
                  : "text-[#DCEBFA]/85 hover:text-white hover:bg-white/10"
              }`}
            >
              <HomeIcon className="w-3.5 h-3.5" />
              Home
            </Link>

            {(["explore", "institutes", "resources", "about"] as const).map((key) => {
              const menu = navMenus[key];
              const isOpen = openDropdown === key;
              return (
                <div
                  key={key}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(key)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : key)}
                    className={`flex items-center gap-1 px-3 py-2 rounded-full text-xs xl:text-sm font-medium transition-all ${
                      isOpen
                        ? "bg-white/16 text-white"
                        : "text-[#DCEBFA]/85 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {menu.label}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 pt-3 w-64 origin-top-left"
                      >
                        <div className="bg-[#09264B]/96 backdrop-blur-2xl border border-white/15 rounded-2xl p-1.5 shadow-2xl">
                          {menu.items.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setOpenDropdown(null)}
                              className="block px-3.5 py-2.5 rounded-xl hover:bg-white/12 transition-colors"
                            >
                              <div className="text-sm font-semibold text-white">{item.name}</div>
                              {item.desc && (
                                <div className="text-[11px] text-[#DCEBFA]/65 mt-0.5">{item.desc}</div>
                              )}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search internships (Cmd+K)"
              title="Quick Search (⌘K)"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center text-[#EDF5FF] transition-colors"
            >
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                aria-expanded={isNotifOpen}
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center text-[#EDF5FF] transition-colors"
              >
                <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#19B889] ring-2 ring-[#09264B]" />
                )}
              </button>

              <AnimatePresence>
                {isNotifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="fixed sm:absolute top-16 sm:top-full right-3 sm:right-0 sm:mt-3 w-[calc(100vw-1.5rem)] max-w-xs sm:w-80 bg-[#09264B]/96 backdrop-blur-2xl border border-white/15 rounded-2xl p-3 shadow-2xl z-50"
                  >
                    <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        Alerts ({unreadCount} unread)
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#3986D8] hover:text-sky-300 flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" /> Mark read
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setIsNotifOpen(false)}
                          className={`block p-2.5 rounded-xl transition-colors ${
                            n.read ? "hover:bg-white/8 opacity-75" : "bg-white/10 hover:bg-white/15"
                          }`}
                        >
                          <div className="text-xs font-semibold text-white">{n.title}</div>
                          <div className="text-[11px] text-[#DCEBFA]/70 mt-0.5">{n.subtitle}</div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Saved Opportunities */}
            <Link
              href="/saved"
              aria-label={`Saved opportunities (${savedIds.length})`}
              title="Saved Opportunities & Tracker"
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center text-[#EDF5FF] transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {savedIds.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#3986D8] text-white text-[9px] font-bold flex items-center justify-center border border-[#09264B]">
                  {savedIds.length}
                </span>
              )}
            </Link>

            {/* User Profile Button */}
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              aria-label="User profile and alert preferences"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#3986D8] to-[#102D55] border-2 border-white/40 flex items-center justify-center text-white text-[11px] font-bold hover:scale-105 transition-transform shadow-md"
            >
              {profile.name ? profile.name.slice(0, 2).toUpperCase() : <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/12 hover:bg-white/22 border border-white/20 flex items-center justify-center text-white"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-[210] lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#09264B]/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-[#09264B] border-l border-white/15 p-6 flex flex-col text-white overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-5 mb-5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <Snowflake className="w-5 h-5 text-[#DCEBFA]" />
                  <span className="font-serif font-bold text-lg">Winter 2026</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-full hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1.5 flex-1">
                {[
                  { label: "Home", href: "/", Icon: HomeIcon },
                  { label: "Explore Opportunities", href: "/#explorer", Icon: Compass },
                  { label: "Institutes Directory", href: "/institutes", Icon: Building2 },
                  { label: "Companies & PSUs", href: "/companies", Icon: Building2 },
                  { label: "Prep Resources", href: "/resources", Icon: BookOpen },
                  { label: `Saved & Tracker (${savedIds.length})`, href: "/saved", Icon: Bookmark },
                  { label: "About Us", href: "/about", Icon: Info },
                ].map(({ label, href, Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-2xl hover:bg-white/10 text-sm font-semibold text-[#EDF5FF]"
                  >
                    <Icon className="w-4 h-4 text-[#3986D8]" />
                    {label}
                  </Link>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsProfileModalOpen(true);
                }}
                className="mt-6 w-full py-3 rounded-2xl bg-[#3986D8] text-white font-semibold text-sm"
              >
                Candidate Profile & Alerts
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
