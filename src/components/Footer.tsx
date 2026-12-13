"use client";

import { useState } from "react";
import { Mail, Globe, Briefcase, ArrowRight, Heart, Snowflake, CheckCircle2, BookOpen } from "lucide-react";
import Link from "next/link";
import { logFirebaseEvent } from "@/lib/firebase";
import { useUserExperience } from "./UserExperienceProvider";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useUserExperience();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    logFirebaseEvent("newsletter_signup", { source: "footer" });
    setSubscribed(true);
    setEmail("");
    showToast("Subscribed to 2026 Winter Internship alerts", "success");
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <footer className="relative bg-gradient-to-b from-[#102D55] to-[#09264B] text-[#F8FBFF] pt-20 pb-12 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-14">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <div className="w-11 h-11 bg-white/10 border border-white/20 rounded-xl flex items-center justify-center group-hover:bg-white group-hover:text-[#09264B] transition-colors">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <div className="font-serif text-xl font-bold tracking-tight">
                  Winter Internships 2026
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-widest text-[#DCEBFA]/60">
                  summerinternship2026.in
                </div>
              </div>
            </Link>
            <p className="text-[#DCEBFA]/75 text-sm leading-relaxed max-w-sm">
              The premier discovery engine for IIT, NIT, IIIT, PSU, government, and corporate internships in India — curated, verified, and updated daily.
            </p>
            <div className="flex gap-2.5">
              {[
                { Icon: Globe, href: "/institutes", label: "Institutes" },
                { Icon: Briefcase, href: "/companies", label: "Companies" },
                { Icon: BookOpen, href: "/resources", label: "Resources" },
                { Icon: Mail, href: "/contact", label: "Contact" },
              ].map(({ Icon, href, label }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white hover:text-[#09264B] transition-colors border border-white/10"
                >
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Discovery */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#DCEBFA]/55">
              Directories
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-[#DCEBFA]/85">
              <li>
                <Link href="/#explorer" className="hover:text-white transition-colors">
                  Live Opportunities
                </Link>
              </li>
              <li>
                <Link href="/institutes" className="hover:text-white transition-colors">
                  Institute Directory
                </Link>
              </li>
              <li>
                <Link href="/companies" className="hover:text-white transition-colors">
                  Company & PSU Directory
                </Link>
              </li>
              <li>
                <Link href="/resources" className="hover:text-white transition-colors">
                  Preparation Resources
                </Link>
              </li>
              <li>
                <Link href="/saved" className="hover:text-white transition-colors">
                  Saved & Tracker
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Network */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#DCEBFA]/55">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-[#DCEBFA]/85">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/accenture-winter-internships" className="hover:text-white transition-colors">
                  Featured Company Hubs
                </Link>
              </li>
              <li>
                <a
                  href="https://internshipshub.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1"
                >
                  InternshipHub <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#DCEBFA]/55">
              Stay Updated
            </h4>
            <form onSubmit={handleSubscribe} className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                aria-label="Email for internship alerts"
                className="w-full bg-white/10 border border-white/15 rounded-2xl pl-4 pr-12 py-3 text-sm text-white outline-none focus:border-[#3986D8] placeholder:text-white/40"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="absolute right-1.5 top-1.5 bottom-1.5 bg-white text-[#102D55] px-3 rounded-xl flex items-center justify-center hover:bg-[#EDF5FF]"
              >
                {subscribed ? (
                  <CheckCircle2 className="w-4 h-4 text-[#19B889]" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </form>
            <p className="text-[11px] text-[#DCEBFA]/55 leading-relaxed">
              High-signal internship & deadline alerts for the 2026 cycle.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[#DCEBFA]/65">
            <span>© 2026 Winter Internships 2026</span>
            <span>•</span>
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms & Conditions
            </Link>
            <Link href="/disclaimer" className="hover:text-white">
              Disclaimer
            </Link>
          </div>

          <div className="flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full border border-white/10 text-[11px] font-semibold text-[#DCEBFA]">
            <span>Built with</span>
            <Heart className="w-3.5 h-3.5 text-[#19B889] fill-[#19B889]" />
            <span>in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
