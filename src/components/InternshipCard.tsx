"use client";

import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  Calendar,
  Bookmark,
  BadgeCheck,
  Briefcase,
  ArrowUpRight,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { type EnrichedInternship } from "@/lib/internships";
import { logFirebaseEvent } from "@/lib/firebase";
import { useUserExperience } from "./UserExperienceProvider";

interface InternshipCardProps {
  internship: EnrichedInternship;
}

export default function InternshipCard({ internship }: InternshipCardProps) {
  const { isSaved, toggleSave, markApplied } = useUserExperience();
  const saved = isSaved(internship.id);

  const initials = internship.organization
    .split(/[\s\-()]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const handleCardClick = () => {
    logFirebaseEvent("select_internship_card", {
      item_id: internship.id,
      item_name: internship.title,
      organization: internship.organization,
      category: internship.category,
      stipend: internship.stipend,
    });
  };

  const handleApplyClick = () => {
    logFirebaseEvent("apply_click", {
      item_id: internship.id,
      item_name: internship.title,
      organization: internship.organization,
      apply_url: internship.applyUrl || "",
    });
    markApplied(internship.id, "Applied", internship.title);
  };

  const applyHref =
    internship.applyUrl && internship.applyUrl !== "WAITING_FOR_URL"
      ? internship.applyUrl
      : `https://internshipshub.in/internships/${internship.hubSlug || ""}`;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group bg-white/85 hover:bg-white backdrop-blur-lg border border-[#DCEBFA] hover:border-[#3986D8]/50 rounded-3xl p-5 sm:p-6 shadow-[0_10px_30px_-12px_rgba(9,38,75,0.08)] hover:shadow-[0_20px_48px_-12px_rgba(9,38,75,0.16)] transition-all flex flex-col h-full"
    >
      {/* Top: Logo + Organization + Verification + Bookmark */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/${internship.isIIT || internship.isNIT || internship.isIIIT ? "institutes" : "companies"}/${internship.orgSlug}`}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#102D55] to-[#3986D8] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm"
            aria-label={internship.organization}
          >
            {initials || "WI"}
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#102D55] truncate">
                {internship.organization}
              </span>
              <BadgeCheck
                className="w-3.5 h-3.5 text-[#19B889] shrink-0"
                aria-label="Verified listing"
              />
            </div>
            <span className="text-[11px] font-medium text-[#7188A5] block truncate">
              {internship.domain}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleSave(internship.id, internship.title)}
          aria-label={saved ? "Remove from saved opportunities" : "Save opportunity"}
          aria-pressed={saved}
          className={`p-2 rounded-xl border transition-all shrink-0 ${
            saved
              ? "bg-[#102D55] text-white border-[#102D55]"
              : "bg-[#EDF5FF] text-[#7188A5] border-[#DCEBFA] hover:text-[#102D55] hover:border-[#3986D8]"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Middle: Title + Category Badge + Short Description */}
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <span className="px-2.5 py-0.5 rounded-full bg-[#102D55] text-white text-[10px] font-bold uppercase tracking-wider">
            {internship.category}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#EDF5FF] text-[#3986D8] border border-[#DCEBFA] text-[10px] font-bold uppercase tracking-wider">
            {internship.normalizedWorkMode}
          </span>
        </div>

        <Link href={`/internships/${internship.id}`} onClick={handleCardClick}>
          <h3 className="text-base sm:text-lg font-bold text-[#102D55] group-hover:text-[#3986D8] transition-colors leading-snug mb-2 line-clamp-2">
            {internship.title}
          </h3>
        </Link>

        <p className="text-xs text-[#7188A5] leading-relaxed line-clamp-2 mb-4">
          {internship.shortDescription}
        </p>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-x-3 gap-y-2 py-3 border-y border-[#DCEBFA]/80 text-[11px] font-medium text-[#102D55]/85">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#3986D8] shrink-0" />
            <span className="truncate">{internship.location}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="w-3.5 h-3.5 text-[#3986D8] shrink-0" />
            <span className="truncate">{internship.normalizedDuration}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Wallet className="w-3.5 h-3.5 text-[#19B889] shrink-0" />
            <span className="truncate font-semibold">{internship.stipend}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-[#7188A5] shrink-0" />
            <span className="truncate">By {internship.deadline}</span>
          </div>
        </div>
      </div>

      {/* Bottom: Posted Date + View Details + Apply Now */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <span className="text-[11px] font-medium text-[#7188A5] flex items-center gap-1 truncate">
          <Briefcase className="w-3 h-3 shrink-0" />
          {internship.datePosted ? `Posted ${internship.datePosted}` : "2026 Cycle"}
        </span>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <Link
            href={`/internships/${internship.id}`}
            onClick={handleCardClick}
            className="px-3 py-1.5 rounded-xl bg-[#EDF5FF] hover:bg-[#DCEBFA] text-[#102D55] text-xs font-semibold transition-colors"
          >
            View Details
          </Link>
          <a
            href={applyHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleApplyClick}
            className="frost-pill-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-transform hover:scale-[1.02]"
          >
            Apply <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
