"use client";

import { useRouter } from "next/navigation";
import { type Internship } from "@/hooks/useSearchAndFilter";
import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  ArrowLeft,
  Calendar,
  Building2,
  CheckCircle2,
  Share2,
  Bookmark,
  Download,
  Snowflake,
} from "lucide-react";
import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { trackApplyClick } from "@/lib/firebase";

interface InternshipDetailContentProps {
  internship: Internship;
}

export default function InternshipDetailContent({
  internship,
}: InternshipDetailContentProps) {
  const router = useRouter();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [countdown, setCountdown] = useState<{
    d: string;
    h: string;
    m: string;
  } | null>(null);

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
    const handleScroll = () => {
      const totalHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) return;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(progress);
    };
    window.addEventListener("scroll", handleScroll);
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

  const handleApply = () => {
    trackApplyClick({
      id: internship.id,
      title: internship.title,
      organization: internship.organization,
      applyUrl: internship.applyUrl,
    });
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#14335A", "#3B76B8", "#EBF4FA", "#0EA5E9"],
    });
  };

  return (
    <main className="min-h-screen pt-28 pb-32 px-4 md:px-6 relative selection:bg-primary selection:text-white">
      {/* Top Winter Scenic Accent Header Aura */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[420px] bg-cover bg-center opacity-35 -z-10"
        style={{ backgroundImage: "url('/images/winter-landscape.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-transparent via-[#EBF3FB]/70 to-[#EDF4FB] -z-10"
      />

      {/* Floating Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1.5 bg-[#14335A]/10 z-[100]">
        <motion.div
          className="h-full bg-gradient-to-r from-[#14335A] to-[#0EA5E9]"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-[#18375D] font-semibold hover:text-[#0C203B] transition-all group px-4 py-2 glass-frost rounded-full"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />{" "}
            Back
          </button>

          <div className="flex gap-2.5">
            <button
              type="button"
              aria-label="Share internship"
              className="p-3 glass-frost rounded-2xl text-[#18375D] hover:bg-white transition-all"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Bookmark internship"
              className="p-3 glass-frost rounded-2xl text-[#18375D] hover:bg-white transition-all"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-frost rounded-[36px] p-7 md:p-11"
            >
              <div className="flex flex-wrap gap-2.5 mb-7">
                <span className="px-4 py-1.5 frost-pill-btn rounded-full text-[11px] font-bold tracking-wider uppercase">
                  {internship.category}
                </span>
                <span className="px-4 py-1.5 bg-sky-500/12 text-sky-700 border border-sky-300/40 rounded-full text-[11px] font-bold tracking-wider uppercase flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
                  </span>
                  HIRING NOW
                </span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#132F54] mb-5 leading-[1.1] tracking-tight">
                {internship.title}
              </h1>

              <div className="flex items-center gap-3.5 text-lg sm:text-xl text-[#3B5E86] font-bold mb-10">
                <div className="w-11 h-11 rounded-2xl bg-[#14335A]/10 text-[#14335A] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                {internship.organization}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
                <div className="p-5 bg-white/75 border border-white rounded-3xl group hover:bg-[#14335A] transition-all cursor-default shadow-sm">
                  <MapPin className="w-5 h-5 text-[#3B76B8] mb-2.5 group-hover:text-sky-200" />
                  <span className="block text-[10px] font-bold uppercase text-[#5B7898] mb-1 group-hover:text-sky-100/70 tracking-wider">
                    Location
                  </span>
                  <span className="font-bold text-sm text-[#132F54] group-hover:text-white">
                    {internship.location}
                  </span>
                </div>
                <div className="p-5 bg-white/75 border border-white rounded-3xl group hover:bg-[#14335A] transition-all cursor-default shadow-sm">
                  <Clock className="w-5 h-5 text-[#3B76B8] mb-2.5 group-hover:text-sky-200" />
                  <span className="block text-[10px] font-bold uppercase text-[#5B7898] mb-1 group-hover:text-sky-100/70 tracking-wider">
                    Duration
                  </span>
                  <span className="font-bold text-sm text-[#132F54] group-hover:text-white">
                    {internship.duration || "6 - 8 Weeks"}
                  </span>
                </div>
                <div className="p-5 bg-white/75 border border-white rounded-3xl group hover:bg-[#14335A] transition-all cursor-default shadow-sm">
                  <Calendar className="w-5 h-5 text-[#3B76B8] mb-2.5 group-hover:text-sky-200" />
                  <span className="block text-[10px] font-bold uppercase text-[#5B7898] mb-1 group-hover:text-sky-100/70 tracking-wider">
                    Stipend
                  </span>
                  <span className="font-bold text-sm text-[#132F54] group-hover:text-white">
                    {internship.stipend}
                  </span>
                </div>
              </div>

              <div className="prose max-w-none">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#132F54] mb-8 border-b border-[#14335A]/10 pb-4 flex items-center gap-2.5">
                  <Snowflake className="w-6 h-6 text-[#3B76B8]" />
                  Ultimate Internship Guide 2026
                </h2>
                <div className="space-y-10 text-[#2A476A] text-base sm:text-[17px] leading-relaxed">
                  {internship.contentBlocks ? (
                    internship.contentBlocks.map((block, i) => (
                      <div key={i} className="space-y-4">
                        <h3 className="text-xl font-bold text-[#132F54] flex items-center gap-3">
                          <span className="w-1.5 h-6 bg-[#1E5696] rounded-full" />
                          {block.title}
                        </h3>
                        {block.content && (
                          <div className="whitespace-pre-wrap">{block.content}</div>
                        )}
                        {block.list && (
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 my-6">
                            {block.list.map((item, j) => (
                              <li
                                key={j}
                                className="flex items-start gap-3 p-4 bg-white/75 rounded-2xl border border-white shadow-sm"
                              >
                                <CheckCircle2 className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                                <span className="font-semibold text-sm text-[#18375D]">
                                  {item}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>Loading the ultimate guide for {internship.title}...</p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sticky top-28 space-y-6"
            >
              {/* Application Card */}
              <div className="bg-gradient-to-b from-[#173A64] to-[#0E2440] text-white p-8 rounded-[32px] shadow-[0_24px_50px_-12px_rgba(14,36,64,0.4)] border border-white/15">
                <div className="mb-7">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-sky-200/75 mb-1 block text-center">
                    Apply By: {formattedDeadline}
                  </span>
                  {countdown ? (
                    <div className="flex justify-center gap-5 mt-3">
                      {[
                        { val: countdown.d, unit: "Days" },
                        { val: countdown.h, unit: "Hours" },
                        { val: countdown.m, unit: "Mins" },
                      ].map((time, i) => (
                        <div key={i} className="text-center">
                          <div className="text-3xl font-black">{time.val}</div>
                          <div className="text-[10px] text-sky-200/60 uppercase font-bold">
                            {time.unit}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center mt-2 text-2xl font-bold tracking-tight">
                      {formattedDeadline}
                    </div>
                  )}
                </div>

                <a
                  href={
                    internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL"
                      ? internship.applyUrl
                      : `https://internshipshub.in/internships/${internship.hubSlug || ""}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Apply for ${internship.title} at ${internship.organization} on InternshipHub`}
                  onClick={handleApply}
                  className="w-full bg-white text-[#132F54] py-4 rounded-full font-bold text-center block text-sm uppercase tracking-wider hover:bg-sky-50 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl group mb-3"
                >
                  Apply Now{" "}
                  <Download className="w-4 h-4 inline-block ml-1.5 group-hover:translate-y-0.5 transition-transform" />
                </a>
                <p className="text-[11px] text-center text-sky-100/60 font-medium">
                  Verify through the official portal before applying.
                </p>
              </div>

              {/* Prep Hub */}
              <div className="glass-frost p-7 rounded-[32px]">
                <h4 className="font-serif text-xl font-bold text-[#132F54] mb-5 flex items-center gap-2.5">
                  <Snowflake className="w-5 h-5 text-[#3B76B8]" />
                  Prep Checklist
                </h4>
                <div className="space-y-3">
                  {[
                    "Tailor resume to role keywords",
                    "Prepare No Objection Certificate (NOC)",
                    "Highlight 2 strong technical projects",
                  ].map((tip, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/75 text-[#18375D] text-sm font-semibold border border-white"
                    >
                      <span className="w-1.5 h-1.5 bg-[#1E5696] rounded-full shrink-0" />
                      {tip}
                    </div>
                  ))}
                  <a
                    href={
                      internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL"
                        ? internship.applyUrl
                        : `https://internshipshub.in/internships/${internship.hubSlug || ""}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleApply}
                    className="w-full mt-3 py-3 rounded-full border border-[#14335A] text-[#14335A] font-bold text-xs uppercase tracking-wider hover:bg-[#14335A] hover:text-white transition-all block text-center"
                  >
                    Open Official Guide
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Banner */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.3, type: "spring", damping: 22 }}
        className="fixed bottom-0 left-0 right-0 z-[100] md:hidden p-4 bg-white/85 backdrop-blur-xl border-t border-white"
      >
        <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#4A688A] truncate">
              {internship.organization}
            </p>
            <h4 className="text-sm font-bold text-[#132F54] truncate leading-tight">
              {internship.title}
            </h4>
          </div>
          <a
            href={
              internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL"
                ? internship.applyUrl
                : `https://internshipshub.in/internships/${internship.hubSlug || ""}`
            }
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleApply}
            className="flex-shrink-0 frost-pill-btn px-6 py-3 rounded-full font-bold text-xs uppercase tracking-wider active:scale-95 transition-transform"
          >
            Apply Now
          </a>
        </div>
      </motion.div>
    </main>
  );
}
