"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, Command, ChevronDown, Snowflake } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SearchModal from "./SearchModal";
import WaitlistModal from "./WaitlistModal";

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsAboutOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) {
        setIsAboutOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const aboutLinks = [
    { name: "About Us", href: "/about" },
    { name: "Contact Us", href: "/contact" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Disclaimer", href: "/disclaimer" },
  ];

  return (
    <>
      <nav className="fixed top-5 left-1/2 -translate-x-1/2 z-[150] w-[94%] max-w-[880px]">
        <div className="glass-frost rounded-full px-3 sm:px-4 py-2 flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Winter Internships 2026 Home"
            className="flex items-center gap-2.5 outline-none group shrink-0"
          >
            <div className="w-10 h-10 rounded-full frost-pill-btn flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <Snowflake className="w-5 h-5 text-white transition-transform duration-500 group-hover:rotate-45" />
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-8 text-[13px] font-semibold text-[#18375D]">
            <Link href="/#explorer" className="hover:text-[#0C203B] transition-colors">
              Explorer
            </Link>
            <Link href="/#institutes" className="hover:text-[#0C203B] transition-colors">
              Institutes
            </Link>

            <div
              ref={aboutRef}
              className="relative py-1"
              onMouseEnter={() => setIsAboutOpen(true)}
              onMouseLeave={() => setIsAboutOpen(false)}
            >
              <button
                type="button"
                aria-expanded={isAboutOpen}
                onClick={() => setIsAboutOpen((prev) => !prev)}
                className="flex items-center gap-1 hover:text-[#0C203B] transition-colors cursor-pointer"
              >
                About
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isAboutOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <AnimatePresence>
                {isAboutOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-52 origin-top"
                  >
                    <div className="glass-frost rounded-2xl p-1.5 shadow-2xl overflow-hidden">
                      {aboutLinks.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setIsAboutOpen(false)}
                          className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#18375D] hover:bg-[#14335A] hover:text-white transition-colors"
                        >
                          {link.name}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open quick search"
              className="flex items-center gap-2.5 px-3.5 sm:px-4 py-2 rounded-full bg-white/65 hover:bg-white/90 border border-white/90 text-[13px] font-medium text-[#345377] shadow-[inset_0_1px_2px_rgba(20,51,90,0.06)] transition-all"
            >
              <Search className="w-3.5 h-3.5 text-[#496A90]" />
              <span className="hidden sm:inline">Search</span>
              <span className="hidden md:inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#5C7CA1] pl-1">
                <Command className="w-3 h-3" />K
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsWaitlistOpen(true)}
              className="frost-pill-btn px-5 py-2.5 rounded-full text-[13px] font-semibold transition-transform hover:scale-[1.03] active:scale-[0.97]"
            >
              Waitlist
            </button>
          </div>
        </div>
      </nav>

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
    </>
  );
}
