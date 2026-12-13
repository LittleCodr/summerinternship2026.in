"use client";

import { motion } from "framer-motion";
import { Clock, ExternalLink, Building2, Snowflake } from "lucide-react";
import Link from "next/link";
import { logFirebaseEvent } from "@/lib/firebase";

interface InternshipCardProps {
  internship: {
    id: string;
    title: string;
    organization: string;
    category: string;
    location: string;
    duration?: string;
    stipend: string;
    deadline: string;
    tags: string[];
    hubSlug?: string;
  };
}

export default function InternshipCard({ internship }: InternshipCardProps) {
  const handleCardClick = () => {
    logFirebaseEvent("select_internship_card", {
      item_id: internship.id,
      item_name: internship.title,
      organization: internship.organization,
      category: internship.category,
      stipend: internship.stipend,
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25 }}
      className="group relative bg-white/80 backdrop-blur-xl border border-white/95 rounded-[28px] p-6 sm:p-7 transition-all hover:bg-white/95 hover:border-sky-200/90 shadow-[0_12px_36px_-10px_rgba(20,51,90,0.08)] hover:shadow-[0_24px_54px_-12px_rgba(20,51,90,0.16)] flex flex-col h-full overflow-hidden"
    >
      {/* Subtle frost accent corner */}
      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-20 transition-opacity pointer-events-none">
        <Snowflake className="w-6 h-6 text-[#1E5696]" />
      </div>

      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="flex gap-2 flex-wrap">
          <span className="px-3.5 py-1 frost-pill-btn rounded-full text-[10px] font-bold tracking-wider uppercase">
            {internship.category}
          </span>
          {internship.duration && (
            <span className="px-3 py-1 bg-[#EBF3FB] text-[#355276] border border-[#D4E6F5] rounded-full text-[10px] font-semibold tracking-wide uppercase flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[#4B7EB8]" /> {internship.duration}
            </span>
          )}
        </div>
        <Link
          href={`/internships/${internship.id}`}
          onClick={handleCardClick}
          aria-label={`View ${internship.title}`}
          className="w-10 h-10 rounded-xl bg-[#EBF3FB] text-[#14335A] flex items-center justify-center group-hover:bg-[#14335A] group-hover:text-white transition-all shadow-sm shrink-0"
        >
          <ExternalLink className="w-4 h-4 transition-transform group-hover:scale-110" />
        </Link>
      </div>

      <Link
        href={`/internships/${internship.id}`}
        onClick={handleCardClick}
        className="flex-1 space-y-3"
      >
        <div className="flex items-center gap-2 text-[#4A6B90] font-bold text-[11px] uppercase tracking-[0.14em]">
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{internship.organization}</span>
        </div>
        <h3 className="text-xl font-bold text-[#132F54] group-hover:text-[#1E5696] transition-colors leading-snug tracking-tight">
          {internship.title}
        </h3>

        <div className="grid grid-cols-1 gap-1.5 pt-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#4A688A]">
            <span className="w-1.5 h-1.5 bg-[#3B76B8]/50 rounded-full shrink-0" />
            <span className="truncate">{internship.location}</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#4A688A]">
            <span className="w-1.5 h-1.5 bg-sky-500/60 rounded-full shrink-0" />
            <span>Until {internship.deadline}</span>
          </div>
        </div>
      </Link>

      <div className="mt-6 pt-5 border-t border-[#14335A]/8 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="block text-[10px] text-[#5B7898] uppercase font-bold tracking-widest mb-0.5">
            Monthly Yield
          </span>
          <span className="text-sm sm:text-base font-extrabold text-[#132F54] tracking-tight block truncate">
            {internship.stipend}
          </span>
        </div>
        <Link
          href={`/internships/${internship.id}`}
          onClick={handleCardClick}
          title={`View full details and application steps for ${internship.title} at ${internship.organization}`}
          className="px-5 py-2.5 rounded-full bg-[#EBF3FB] text-[#14335A] font-bold text-xs tracking-wide hover:bg-[#14335A] hover:text-white transition-all shadow-sm shrink-0"
        >
          Apply Now
        </Link>
      </div>
    </motion.div>
  );
}
