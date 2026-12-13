"use client";

import { useState } from "react";
import { Mail, Globe, Camera, Briefcase, ArrowRight, Heart, Snowflake, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { logFirebaseEvent } from "@/lib/firebase";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    logFirebaseEvent("newsletter_signup", { source: "footer" });
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <footer className="relative bg-gradient-to-b from-[#132F54] to-[#0A1D36] text-[#EDF4FB] pt-24 pb-12 px-6 overflow-hidden">
      {/* Decorative arctic aura */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-sky-300/[0.06] rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[340px] h-[340px] bg-blue-400/[0.06] rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-3 group w-fit">
              <div className="w-11 h-11 bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-[#132F54] transition-all">
                <Snowflake className="w-6 h-6" />
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight">
                WinterInterns<span className="text-sky-300/75">.in</span>
              </span>
            </Link>
            <p className="text-sky-100/70 text-base leading-relaxed max-w-sm font-medium">
              The premier discovery engine for high-signal internships. Bridging India&apos;s brightest minds with IIT, NIT, and elite corporate opportunities.
            </p>
            <div className="flex gap-3">
              {[
                { Icon: Globe, label: "Website" },
                { Icon: Camera, label: "Gallery" },
                { Icon: Briefcase, label: "Careers" },
                { Icon: Mail, label: "Email" },
              ].map(({ Icon, label }, i) => (
                <Link
                  key={i}
                  href="/contact"
                  aria-label={label}
                  className="w-11 h-11 rounded-2xl bg-white/8 flex items-center justify-center hover:bg-white hover:text-[#132F54] transition-all hover:-translate-y-0.5 border border-white/10"
                >
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Discovery Links */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-sky-200/50">
              Discovery
            </h4>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <Link
                  href="/#explorer"
                  className="text-sky-100/75 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  Explore All <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
              <li>
                <Link
                  href="/#institutes"
                  className="text-sky-100/75 hover:text-white transition-colors"
                >
                  IIT/NIT Roles
                </Link>
              </li>
              <li>
                <Link
                  href="/#institutes"
                  className="text-sky-100/75 hover:text-white transition-colors"
                >
                  Corporate Tiers
                </Link>
              </li>
              <li>
                <Link
                  href="/accenture-winter-internships"
                  className="text-sky-100/75 hover:text-white transition-colors"
                >
                  Featured Hubs
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Network */}
          <div className="space-y-5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-sky-200/50">
              Company
            </h4>
            <ul className="space-y-3 text-sm font-semibold">
              <li>
                <Link href="/about" className="text-sky-100/75 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-sky-100/75 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="https://internshipshub.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Explore premium internship guides on InternshipHub"
                  className="text-sky-100/75 hover:text-white transition-colors flex items-center gap-1.5"
                >
                  InternshipHub <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-sky-200/50">
              Stay Updated
            </h4>
            <form onSubmit={handleSubscribe} className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                aria-label="Email for internship alerts"
                className="w-full bg-white/8 border border-white/15 rounded-2xl pl-4 pr-12 py-3.5 font-medium text-sm text-white outline-none focus:border-sky-300/60 transition-all placeholder:text-sky-100/35"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="absolute right-1.5 top-1.5 bottom-1.5 bg-white text-[#132F54] px-3 rounded-xl flex items-center justify-center hover:bg-sky-100 transition-colors"
              >
                {subscribed ? (
                  <CheckCircle2 className="w-4 h-4 text-sky-600" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </form>
            <p className="text-[11px] font-medium text-sky-100/45 leading-relaxed">
              No spam. Just high-signal internship alerts for the 2026 cycle.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-semibold text-sky-100/55">
            <span>© 2026 SummerInternships.in</span>
            <span className="hidden md:block w-1 h-1 bg-white/30 rounded-full" />
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
            <Link href="/disclaimer" className="hover:text-white transition-colors">
              Disclaimer
            </Link>
          </div>

          <div className="flex items-center gap-2 px-5 py-2 bg-white/8 rounded-full border border-white/10">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-sky-100/60">
              Built with
            </span>
            <Heart className="w-3.5 h-3.5 text-sky-300 fill-sky-300 animate-pulse" />
            <span className="text-[11px] font-semibold tracking-wider uppercase text-sky-100/80">
              in India
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
