"use client";

import { useState, useMemo } from "react";
import { ALL_INTERNSHIPS, type EnrichedInternship } from "@/lib/internships";
import {
  INITIAL_SIDEBAR_FILTERS,
  type SidebarFiltersState,
} from "@/components/FilterSidebar";
import { type SortOption } from "@/components/FilterBar";

export type { ContentBlock, RawInternship as Internship } from "@/lib/internships";

function matchesCategoryKey(item: EnrichedInternship, key: string): boolean {
  if (!key || key === "All") return true;
  if (key === "IIT") return item.isIIT;
  if (key === "NIT") return item.isNIT;
  if (key === "IIIT") return item.isIIIT;
  if (key === "Corporate") return item.isCorporate;
  if (key === "Remote") return item.normalizedWorkMode === "Remote";
  if (key === "Government" || key === "Govt") return item.isGovt;
  if (key === "Research") return item.isResearch;
  if (key === "Winter") return item.isWinter;
  return item.category === key;
}

export function useSearchAndFilter(data: EnrichedInternship[] = ALL_INTERNSHIPS) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortOption>("latest");
  const [sidebarFilters, setSidebarFilters] = useState<SidebarFiltersState>(
    INITIAL_SIDEBAR_FILTERS
  );

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const orgQ = sidebarFilters.organizationQuery.trim().toLowerCase();

    const filtered = data.filter((item) => {
      // Text search
      if (q) {
        const hit =
          item.title.toLowerCase().includes(q) ||
          item.organization.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.domain.toLowerCase().includes(q) ||
          (item.tags || []).some((tag) => tag.toLowerCase().includes(q));
        if (!hit) return false;
      }

      // Top category pill
      if (!matchesCategoryKey(item, activeFilter)) return false;

      // Sidebar: Institute / Company
      if (orgQ && !item.organization.toLowerCase().includes(orgQ)) return false;

      // Sidebar: Category
      if (
        sidebarFilters.category !== "All" &&
        !matchesCategoryKey(item, sidebarFilters.category)
      ) {
        return false;
      }

      // Sidebar: Domain
      if (sidebarFilters.domain !== "All" && item.domain !== sidebarFilters.domain) {
        return false;
      }

      // Sidebar: Location
      if (sidebarFilters.location !== "All") {
        const loc = sidebarFilters.location.toLowerCase();
        const itemLoc = item.location.toLowerCase();
        if (loc === "remote") {
          if (item.normalizedWorkMode !== "Remote") return false;
        } else if (loc === "new delhi" || loc === "delhi" || loc === "delhi ncr") {
          if (!itemLoc.includes("delhi")) return false;
        } else if (loc === "bangalore" || loc === "bengaluru") {
          if (!itemLoc.includes("bangalore") && !itemLoc.includes("bengaluru")) return false;
        } else if (!itemLoc.includes(loc)) {
          return false;
        }
      }

      // Sidebar: Work mode
      if (
        sidebarFilters.workMode !== "All" &&
        item.normalizedWorkMode !== sidebarFilters.workMode
      ) {
        return false;
      }

      // Sidebar: Paid vs Unpaid
      if (sidebarFilters.paidStatus === "Paid" && !item.isPaid) return false;
      if (sidebarFilters.paidStatus === "Unpaid" && item.isPaid) return false;

      // Sidebar: Stipend range
      if (sidebarFilters.stipendRange === "10k" && item.stipendValue < 10000) return false;
      if (sidebarFilters.stipendRange === "25k" && item.stipendValue < 25000) return false;
      if (sidebarFilters.stipendRange === "50k" && item.stipendValue < 50000) return false;

      // Sidebar: Duration
      if (
        sidebarFilters.duration !== "All" &&
        item.durationBucket !== sidebarFilters.duration
      ) {
        return false;
      }

      // Sidebar: Deadline window
      if (sidebarFilters.deadlineWindow !== "All") {
        if (sidebarFilters.deadlineWindow === "rolling") {
          if (!/rolling/i.test(item.deadline)) return false;
        } else if (sidebarFilters.deadlineWindow === "jan15") {
          if (item.deadline !== "2027-01-15") return false;
        } else if (sidebarFilters.deadlineWindow === "lateJan") {
          if (!(item.deadline > "2027-01-15" && item.deadline <= "2027-01-31")) return false;
        } else if (sidebarFilters.deadlineWindow === "febMar") {
          if (!(item.deadline >= "2027-02-01" && item.deadline <= "2027-03-31")) return false;
        }
      }

      // Sidebar: Eligibility
      if (
        sidebarFilters.eligibility !== "All" &&
        item.eligibility !== sidebarFilters.eligibility
      ) {
        return false;
      }

      return true;
    });

    // Sorting
    const sorted = [...filtered];
    if (sortBy === "latest") {
      sorted.sort((a, b) => (b.datePosted || "").localeCompare(a.datePosted || ""));
    } else if (sortBy === "deadline") {
      sorted.sort((a, b) => {
        const aRoll = /rolling/i.test(a.deadline);
        const bRoll = /rolling/i.test(b.deadline);
        if (aRoll && !bRoll) return 1;
        if (!aRoll && bRoll) return -1;
        return a.deadline.localeCompare(b.deadline);
      });
    } else if (sortBy === "stipend") {
      sorted.sort((a, b) => b.stipendValue - a.stipendValue || Number(b.isPaid) - Number(a.isPaid));
    } else if (sortBy === "relevant") {
      sorted.sort((a, b) => {
        if (!q) return (b.updatedAt || "").localeCompare(a.updatedAt || "");
        const aTitle = a.title.toLowerCase().includes(q) ? 2 : 0;
        const bTitle = b.title.toLowerCase().includes(q) ? 2 : 0;
        const aOrg = a.organization.toLowerCase().includes(q) ? 1 : 0;
        const bOrg = b.organization.toLowerCase().includes(q) ? 1 : 0;
        return bTitle + bOrg - (aTitle + aOrg);
      });
    }

    return sorted;
  }, [data, searchQuery, activeFilter, sortBy, sidebarFilters]);

  const activeSidebarCount = useMemo(() => {
    let count = 0;
    (Object.keys(INITIAL_SIDEBAR_FILTERS) as (keyof SidebarFiltersState)[]).forEach((k) => {
      if (sidebarFilters[k] !== INITIAL_SIDEBAR_FILTERS[k]) count++;
    });
    return count;
  }, [sidebarFilters]);

  const resetAll = () => {
    setSearchQuery("");
    setActiveFilter("All");
    setSidebarFilters(INITIAL_SIDEBAR_FILTERS);
  };

  return {
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    sortBy,
    setSortBy,
    sidebarFilters,
    setSidebarFilters,
    activeSidebarCount,
    filteredData,
    resetAll,
  };
}
