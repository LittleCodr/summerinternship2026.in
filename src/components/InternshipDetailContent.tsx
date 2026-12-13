"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  MapPin,
  Clock,
  ArrowLeft,
  Calendar,
  Building2,
  CheckCircle2,
  Share2,
  Bookmark,
  ExternalLink,
  Snowflake,
  BadgeCheck,
  Wallet,
  GraduationCap,
  Laptop,
  ArrowRight,
} from "lucide-react";
import { type EnrichedInternship } from "@/lib/internships";
import { trackApplyClick } from "@/lib/firebase";
import { useUserExperience, type ApplicationStatus } from "./UserExperienceProvider";

interface InternshipDetailContentProps {
  internship: EnrichedInternship;
  related: EnrichedInternship[];
}

export default function InternshipDetailContent({
  internship,
  related,
}: InternshipDetailContentProps) {
  const { isSaved, toggleSave, recordView, appliedMap, markApplied, showToast } =
    useUserExperience();

  const [scrollProgress, setScrollProgress] = useState(0);
  const [showDesktopStickyApply, setShowDesktopStickyApply] = useState(false);
  const [countdown, setCountdown] = useState<{
    d: string;
    h: string;
    m: string;
  } | null>(null);

  const saved = isSaved(internship.id);
  const currentStatus = appliedMap[internship.id];

  const isDatedDeadline = Boolean(
    internship.deadline && /^\d{4}-\d{2}-\d{2}/.test(internship.deadline)
  );
  const formattedDeadline = isDatedDeadline
    ? new Date(`${internship.deadline.slice(0, 10)}T00:00:00Z`).toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "UTC",
        }
      )
    : internship.deadline || "Rolling Basis";

  useEffect(() => {
    recordView(internship.id);
  }, [internship.id, recordView]);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setShowDesktopStickyApply(window.scrollY > 420);
      if (totalHeight <= 0) return;
      setScrollProgress((window.scrollY / totalHeight) * 100);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!isDatedDeadline) return;
    const targetTime = new Date(
      `${internship.deadline.slice(0, 10)}T23:59:59+05:30`
    ).getTime();

    const updateCountdown = () => {
      const diff = Math.max(0, targetTime - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setCountdown({
        d: String(days).padStart(2, "0"),
        h: String(hours).padStart(2, "0"),
        m: String(mins).padStart(2, "0"),
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 60000);
    return () => clearInterval(timer);
  }, [internship.deadline, isDatedDeadline]);

  const applyHref =
    internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL"
      ? internship.applyUrl
      : `https://internshipshub.in/internships/${internship.hubSlug || ""}`;

  const orgProfileHref = `/${
    internship.isIIT || internship.isNIT || internship.isIIIT ? "institutes" : "companies"
  }/${internship.orgSlug}`;

  const handleApply = () => {
    trackApplyClick({
      id: internship.id,
      title: internship.title,
      organization: internship.organization,
      applyUrl: applyHref,
    });
    markApplied(internship.id, "Applied", internship.title);
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#102D55", "#3986D8", "#DCEBFA", "#19B889"],
    });
  };

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: internship.title, url });
      } else if (navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
        showToast("Internship link copied to clipboard", "success");
      }
    } catch {
      // User dismissed share
    }
  };

  return (
    <main className="min-h-screen pt-28 sm:pt-32 pb-32 px-4 sm:px-6 relative">
      {/* Top Aurora Accent */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[360px] bg-cover bg-center opacity-30 -z-10"
        style={{ backgroundImage: "url('/images/winter-aurora.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[360px] bg-gradient-to-b from-[#09264B]/40 via-[#EDF5FF]/75 to-[#EDF5FF] -z-10"
      />

      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-[#102D55]/10 z-[160]">
        <div
          className="h-full bg-gradient-to-r from-[#3986D8] to-[#19B889]"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-[#7188A5]">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full glass-frost text-[#102D55] hover:border-[#3986D8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Link>
            <span>/</span>
            <Link href={orgProfileHref} className="hover:text-[#102D55] truncate max-w-[160px]">
              {internship.organization}
            </Link>
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-[#102D55] truncate max-w-[260px]">
              {internship.title}
            </span>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share opportunity"
              className="p-2.5 glass-frost rounded-xl text-[#102D55] hover:border-[#3986D8]"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => toggleSave(internship.id, internship.title)}
              aria-pressed={saved}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-all ${
                saved
                  ? "bg-[#102D55] text-white border-[#102D55]"
                  : "glass-frost text-[#102D55] hover:border-[#3986D8]"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
              {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-frost rounded-[32px] p-6 sm:p-10"
            >
              {/* Status Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="px-3.5 py-1 frost-pill-btn rounded-full text-[11px] font-bold uppercase tracking-wider">
                  {internship.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] text-[#3986D8] text-[11px] font-bold uppercase">
                  {internship.domain}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#19B889]/12 text-[#19B889] border border-[#19B889]/25 text-[11px] font-bold uppercase inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#19B889]" />
                  Active 2026 Cycle
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#102D55] mb-4 leading-tight">
                {internship.title}
              </h1>

              <Link
                href={orgProfileHref}
                className="inline-flex items-center gap-3 text-base sm:text-lg font-bold text-[#3986D8] hover:text-[#102D55] mb-8 group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDF5FF] border border-[#DCEBFA] flex items-center justify-center text-[#102D55]">
                  <Building2 className="w-5 h-5" />
                </div>
                <span>{internship.organization}</span>
                <BadgeCheck className="w-4 h-4 text-[#19B889]" />
              </Link>

              {/* Key Facts Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 mb-10">
                <div className="p-4 rounded-2xl bg-white/85 border border-[#DCEBFA]">
                  <MapPin className="w-4 h-4 text-[#3986D8] mb-1.5" />
                  <span className="block text-[10px] font-bold uppercase text-[#7188A5]">
                    Location
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#102D55]">
                    {internship.location}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white/85 border border-[#DCEBFA]">
                  <Laptop className="w-4 h-4 text-[#3986D8] mb-1.5" />
                  <span className="block text-[10px] font-bold uppercase text-[#7188A5]">
                    Work Mode
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#102D55]">
                    {internship.normalizedWorkMode}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white/85 border border-[#DCEBFA]">
                  <Clock className="w-4 h-4 text-[#3986D8] mb-1.5" />
                  <span className="block text-[10px] font-bold uppercase text-[#7188A5]">
                    Duration
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#102D55]">
                    {internship.normalizedDuration}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white/85 border border-[#DCEBFA]">
                  <Wallet className="w-4 h-4 text-[#19B889] mb-1.5" />
                  <span className="block text-[10px] font-bold uppercase text-[#7188A5]">
                    Stipend
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#102D55]">
                    {internship.stipend}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white/85 border border-[#DCEBFA]">
                  <Calendar className="w-4 h-4 text-[#3986D8] mb-1.5" />
                  <span className="block text-[10px] font-bold uppercase text-[#7188A5]">
                    Deadline
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#102D55]">
                    {formattedDeadline}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-white/85 border border-[#DCEBFA]">
                  <GraduationCap className="w-4 h-4 text-[#3986D8] mb-1.5" />
                  <span className="block text-[10px] font-bold uppercase text-[#7188A5]">
                    Eligibility
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-[#102D55]">
                    {internship.eligibility}
                  </span>
                </div>
              </div>

              {/* Tags */}
              {internship.tags && internship.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-10">
                  {internship.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-[#EDF5FF] border border-[#DCEBFA] text-xs font-semibold text-[#102D55]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Content Blocks */}
              <div className="space-y-9 border-t border-[#DCEBFA] pt-8">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#102D55] flex items-center gap-2.5">
                  <Snowflake className="w-5 h-5 text-[#3986D8]" />
                  Role Details, Eligibility & Application Guide
                </h2>

                {internship.contentBlocks ? (
                  internship.contentBlocks.map((block, i) => (
                    <section key={i} className="space-y-3.5">
                      <h3 className="text-lg sm:text-xl font-bold text-[#102D55] flex items-center gap-2.5">
                        <span className="w-1.5 h-5 bg-[#3986D8] rounded-full" />
                        {block.title}
                      </h3>
                      {block.content && (
                        <div className="text-sm sm:text-base text-[#102D55]/85 leading-relaxed whitespace-pre-wrap">
                          {block.content}
                        </div>
                      )}
                      {block.list && (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                          {block.list.map((item, j) => (
                            <li
                              key={j}
                              className="flex items-start gap-2.5 p-3.5 bg-white/85 rounded-2xl border border-[#DCEBFA] text-xs sm:text-sm font-semibold text-[#102D55]"
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#19B889] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))
                ) : (
                  <p className="text-sm text-[#7188A5]">{internship.shortDescription}</p>
                )}
              </div>
            </motion.div>

            {/* Related Opportunities */}
            {related.length > 0 && (
              <section aria-label="Related opportunities">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-2xl font-bold text-[#102D55]">
                    Related Opportunities
                  </h2>
                  <Link href="/#explorer" className="text-xs font-semibold text-[#3986D8] hover:underline">
                    View all →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {related.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/internships/${rel.id}`}
                      className="glass-frost rounded-2xl p-5 hover:border-[#3986D8] transition-all flex flex-col justify-between"
                    >
                      <div>
                        <span className="text-[11px] font-bold text-[#3986D8] uppercase">
                          {rel.organization}
                        </span>
                        <h3 className="text-sm font-bold text-[#102D55] mt-1 mb-2 line-clamp-2">
                          {rel.title}
                        </h3>
                      </div>
                      <div className="text-xs text-[#7188A5] flex items-center justify-between pt-3 border-t border-[#DCEBFA]">
                        <span className="truncate">{rel.stipend}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#3986D8] shrink-0" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Primary CTA Card */}
              <div className="bg-gradient-to-b from-[#102D55] to-[#09264B] text-white p-7 rounded-[32px] shadow-2xl border border-white/10">
                <div className="mb-6 text-center">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#DCEBFA]/75 block mb-2">
                    Apply By: {formattedDeadline}
                  </span>
                  {countdown ? (
                    <div className="flex justify-center gap-5">
                      {[
                        { val: countdown.d, unit: "Days" },
                        { val: countdown.h, unit: "Hours" },
                        { val: countdown.m, unit: "Mins" },
                      ].map((t) => (
                        <div key={t.unit}>
                          <div className="text-3xl font-extrabold">{t.val}</div>
                          <div className="text-[10px] uppercase text-[#DCEBFA]/60 font-bold">
                            {t.unit}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-2xl font-bold">{formattedDeadline}</div>
                  )}
                </div>

                <a
                  href={applyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleApply}
                  className="w-full bg-white text-[#102D55] py-4 rounded-2xl font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#EDF5FF] transition-all shadow-lg mb-3"
                >
                  Apply Now <ExternalLink className="w-4 h-4" />
                </a>

                <p className="text-[11px] text-center text-[#DCEBFA]/65">
                  Direct application via verified portal.
                </p>

                {/* Application Tracker */}
                <div className="mt-6 pt-5 border-t border-white/12">
                  <span className="block text-[10px] font-bold uppercase tracking-widest text-[#DCEBFA]/65 mb-2.5 text-center">
                    Track Your Status
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["Saved", "Applied", "Interviewing"] as ApplicationStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => markApplied(internship.id, st, internship.title)}
                        className={`py-2 rounded-xl text-[11px] font-semibold transition-all ${
                          currentStatus === st
                            ? "bg-[#19B889] text-white"
                            : "bg-white/10 text-[#DCEBFA] hover:bg-white/20"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prep Quick Links */}
              <div className="glass-frost p-6 rounded-[32px]">
                <h4 className="font-serif text-lg font-bold text-[#102D55] mb-4 flex items-center gap-2">
                  <Snowflake className="w-4 h-4 text-[#3986D8]" /> Application Readiness
                </h4>
                <ul className="space-y-2.5 text-xs font-semibold text-[#102D55]/85 mb-5">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#19B889] shrink-0" />
                    1-page ATS resume tailored to {internship.domain}
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#19B889] shrink-0" />
                    University NOC / Bonafide ready if academic/PSU
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#19B889] shrink-0" />
                    Updated GitHub / portfolio & transcripts
                  </li>
                </ul>
                <Link
                  href="/resources"
                  className="block w-full py-2.5 rounded-xl bg-[#EDF5FF] border border-[#DCEBFA] text-center text-xs font-bold text-[#102D55] hover:border-[#3986D8]"
                >
                  Open Prep Resources →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Sticky Capsule Apply Bar */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-[140] w-[94%] max-w-xl transition-all duration-300 ${
          showDesktopStickyApply
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "lg:translate-y-6 lg:opacity-0 lg:pointer-events-none"
        }`}
      >
        <div className="rounded-full bg-[#09264B]/92 backdrop-blur-2xl border border-white/20 text-white py-2 pl-4 pr-2 shadow-[0_20px_50px_rgba(9,38,75,0.45)] flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#90C4F8] truncate">
              {internship.organization} · {formattedDeadline}
            </p>
            <h4 className="text-xs sm:text-sm font-bold text-white truncate">
              {internship.title}
            </h4>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleSave(internship.id, internship.title)}
              aria-label={saved ? "Remove from saved" : "Save internship"}
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${
                saved
                  ? "bg-white text-[#102D55] border-white"
                  : "bg-white/10 border-white/20 text-white hover:bg-white/20"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${saved ? "fill-[#102D55]" : ""}`} />
            </button>
            <a
              href={applyHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleApply}
              className="rounded-full bg-white hover:bg-[#EDF5FF] text-[#102D55] px-4 sm:px-5 py-2.5 font-bold text-xs inline-flex items-center gap-1.5 transition-all shrink-0 shadow-sm"
            >
              Apply <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
