"use client";

import { useState, useEffect } from "react";
import { SlidersHorizontal, RotateCcw, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type SidebarFiltersState = {
  organizationQuery: string;
  category: string;
  location: string;
  workMode: string;
  stipendRange: string;
  paidStatus: string;
  duration: string;
  deadlineWindow: string;
  eligibility: string;
  domain: string;
};

export const INITIAL_SIDEBAR_FILTERS: SidebarFiltersState = {
  organizationQuery: "",
  category: "All",
  location: "All",
  workMode: "All",
  stipendRange: "All",
  paidStatus: "All",
  duration: "All",
  deadlineWindow: "All",
  eligibility: "All",
  domain: "All",
};

interface FilterSidebarProps {
  appliedFilters: SidebarFiltersState;
  onApply: (next: SidebarFiltersState) => void;
  onClearAll: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  draft,
  setDraft,
  onApply,
  onClearAll,
}: {
  draft: SidebarFiltersState;
  setDraft: React.Dispatch<React.SetStateAction<SidebarFiltersState>>;
  onApply: () => void;
  onClearAll: () => void;
}) {
  const selectClass =
    "w-full px-3 py-2 rounded-xl bg-[#EDF5FF]/70 border border-[#DCEBFA] text-xs font-semibold text-[#102D55] outline-none focus:border-[#3986D8] transition-colors";
  const labelClass = "block text-[11px] font-bold uppercase tracking-wider text-[#7188A5] mb-1.5";

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="filter-org" className={labelClass}>
          Institute / Company
        </label>
        <input
          id="filter-org"
          type="text"
          value={draft.organizationQuery}
          onChange={(e) => setDraft({ ...draft, organizationQuery: e.target.value })}
          placeholder="e.g. IIT Bombay, Google, IOCL"
          className="w-full px-3 py-2 rounded-xl bg-[#EDF5FF]/70 border border-[#DCEBFA] text-xs font-medium text-[#102D55] placeholder:text-[#7188A5] outline-none focus:border-[#3986D8]"
        />
      </div>

      <div>
        <label htmlFor="filter-category" className={labelClass}>
          Internship Category
        </label>
        <select
          id="filter-category"
          value={draft.category}
          onChange={(e) => setDraft({ ...draft, category: e.target.value })}
          className={selectClass}
        >
          <option value="All">All Categories</option>
          <option value="IIT">IIT Internships</option>
          <option value="NIT">NIT Internships</option>
          <option value="IIIT">IIIT Internships</option>
          <option value="Corporate">Corporate Roles</option>
          <option value="Government">Government / PSUs</option>
          <option value="Research">Research & Science</option>
          <option value="Winter">Winter Programs</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-domain" className={labelClass}>
          Domain
        </label>
        <select
          id="filter-domain"
          value={draft.domain}
          onChange={(e) => setDraft({ ...draft, domain: e.target.value })}
          className={selectClass}
        >
          <option value="All">All Domains</option>
          <option value="AI/ML">AI / ML</option>
          <option value="Software & Web">Software & Web Development</option>
          <option value="Data Science">Data Science & Analytics</option>
          <option value="Research & Science">Research & Science</option>
          <option value="Hardware & Core">Hardware & Core Engineering</option>
          <option value="Finance & Product">Finance, Product & Operations</option>
          <option value="Design, Marketing & Media">Design, Marketing & Media</option>
          <option value="Policy & Govt">Policy & Legal</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-location" className={labelClass}>
          Location
        </label>
        <select
          id="filter-location"
          value={draft.location}
          onChange={(e) => setDraft({ ...draft, location: e.target.value })}
          className={selectClass}
        >
          <option value="All">India (All Locations)</option>
          <option value="Delhi">Delhi / Delhi NCR</option>
          <option value="Mumbai">Mumbai</option>
          <option value="Bangalore">Bangalore / Bengaluru</option>
          <option value="Jaipur">Jaipur</option>
          <option value="Noida">Noida</option>
          <option value="Gurugram">Gurugram</option>
          <option value="Lucknow">Lucknow</option>
          <option value="Agra">Agra</option>
          <option value="Faridabad">Faridabad</option>
          <option value="Ghaziabad">Ghaziabad</option>
          <option value="Jodhpur">Jodhpur</option>
          <option value="Ahmedabad">Ahmedabad</option>
          <option value="Hyderabad">Hyderabad</option>
          <option value="Chennai">Chennai</option>
          <option value="Pune">Pune</option>
          <option value="Kolkata">Kolkata</option>
          <option value="Chandigarh">Chandigarh</option>
          <option value="Remote">Remote</option>
        </select>
      </div>

      <div>
        <span className={labelClass}>Work Mode</span>
        <div className="grid grid-cols-2 gap-1.5">
          {["All", "On-site", "Hybrid", "Remote"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setDraft({ ...draft, workMode: mode })}
              className={`py-1.5 px-2.5 rounded-xl text-xs font-semibold border transition-all ${
                draft.workMode === mode
                  ? "bg-[#102D55] text-white border-[#102D55]"
                  : "bg-[#EDF5FF]/60 text-[#102D55] border-[#DCEBFA] hover:border-[#3986D8]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="filter-paid" className={labelClass}>
            Paid / Unpaid
          </label>
          <select
            id="filter-paid"
            value={draft.paidStatus}
            onChange={(e) => setDraft({ ...draft, paidStatus: e.target.value })}
            className={selectClass}
          >
            <option value="All">All</option>
            <option value="Paid">Paid / Stipend</option>
            <option value="Unpaid">Unpaid / Cert</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-stipend" className={labelClass}>
            Stipend Range
          </label>
          <select
            id="filter-stipend"
            value={draft.stipendRange}
            onChange={(e) => setDraft({ ...draft, stipendRange: e.target.value })}
            className={selectClass}
          >
            <option value="All">Any</option>
            <option value="10k">₹10,000+</option>
            <option value="25k">₹25,000+</option>
            <option value="50k">₹50,000+</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="filter-duration" className={labelClass}>
          Internship Duration
        </label>
        <select
          id="filter-duration"
          value={draft.duration}
          onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
          className={selectClass}
        >
          <option value="All">Any Duration</option>
          <option value="4-8 Weeks">4 - 8 Weeks</option>
          <option value="2-3 Months">2 - 3 Months</option>
          <option value="3-6 Months">3 - 6 Months</option>
          <option value="6+ Months">6+ Months</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-deadline" className={labelClass}>
          Application Deadline
        </label>
        <select
          id="filter-deadline"
          value={draft.deadlineWindow}
          onChange={(e) => setDraft({ ...draft, deadlineWindow: e.target.value })}
          className={selectClass}
        >
          <option value="All">All Deadlines</option>
          <option value="jan15">By Jan 15, 2027</option>
          <option value="lateJan">Jan 16 – Jan 31, 2027</option>
          <option value="febMar">Feb – Mar 2027</option>
          <option value="rolling">Rolling Basis</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-eligibility" className={labelClass}>
          Eligibility
        </label>
        <select
          id="filter-eligibility"
          value={draft.eligibility}
          onChange={(e) => setDraft({ ...draft, eligibility: e.target.value })}
          className={selectClass}
        >
          <option value="All">All Students</option>
          <option value="Undergraduate">Undergraduate (B.Tech/B.E.)</option>
          <option value="Postgraduate">Postgraduate (M.Tech/M.Sc/MBA)</option>
          <option value="All / Open">Open / Interdisciplinary</option>
        </select>
      </div>

      <div className="pt-2 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onApply}
          className="flex-1 frost-pill-btn py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
        >
          <Check className="w-3.5 h-3.5" /> Apply Filters
        </button>
        <button
          type="button"
          onClick={onClearAll}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#DCEBFA] text-xs font-semibold text-[#7188A5] hover:text-[#102D55] hover:border-[#3986D8] flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Clear All
        </button>
      </div>
    </div>
  );
}

export default function FilterSidebar({
  appliedFilters,
  onApply,
  onClearAll,
  mobileOpen,
  onCloseMobile,
}: FilterSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, onCloseMobile]);

  const filterKey = JSON.stringify(appliedFilters);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0" aria-label="Advanced internship filters">
        <div className="sticky top-24 glass-frost rounded-3xl p-5">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#DCEBFA]">
            <div className="flex items-center gap-2 font-bold text-sm text-[#102D55]">
              <SlidersHorizontal className="w-4 h-4 text-[#3986D8]" />
              <span>Refine Results</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClearAll();
                onCloseMobile();
              }}
              className="text-[11px] font-semibold text-[#3986D8] hover:underline"
            >
              Reset
            </button>
          </div>

          <SidebarForm
            key={`desktop-${filterKey}`}
            initial={appliedFilters}
            onApply={(draft) => {
              onApply(draft);
              onCloseMobile();
            }}
            onClearAll={() => {
              onClearAll();
              onCloseMobile();
            }}
          />
        </div>
      </aside>

      {/* Mobile Slide-Out Filter Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[210] lg:hidden" role="dialog" aria-modal="true" aria-label="Filter drawer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="absolute inset-0 bg-[#09264B]/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="absolute left-0 top-0 bottom-0 w-80 max-w-[88vw] bg-[#F8FBFF] border-r border-[#DCEBFA] p-5 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#DCEBFA]">
                <div className="flex items-center gap-2 font-bold text-base text-[#102D55]">
                  <SlidersHorizontal className="w-4 h-4 text-[#3986D8]" />
                  <span>Filter Opportunities</span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close filter drawer"
                  className="p-1.5 rounded-full hover:bg-[#DCEBFA]/60 text-[#102D55]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <SidebarForm
                key={`mobile-${filterKey}`}
                initial={appliedFilters}
                onApply={(draft) => {
                  onApply(draft);
                  onCloseMobile();
                }}
                onClearAll={() => {
                  onClearAll();
                  onCloseMobile();
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarForm({
  initial,
  onApply,
  onClearAll,
}: {
  initial: SidebarFiltersState;
  onApply: (draft: SidebarFiltersState) => void;
  onClearAll: () => void;
}) {
  const [draft, setDraft] = useState<SidebarFiltersState>(initial);
  return (
    <SidebarContent
      draft={draft}
      setDraft={setDraft}
      onApply={() => onApply(draft)}
      onClearAll={() => {
        setDraft(INITIAL_SIDEBAR_FILTERS);
        onClearAll();
      }}
    />
  );
}
